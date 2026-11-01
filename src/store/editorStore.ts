import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  EditorSettings,
  MainViewTab,
  BracketColorizationConfig,
  EditorLayoutMode,
  CursorPosition,
} from "@/types/editor";
import { JsonValidationError, JsonStatistics } from "@/types/json";
import { PREDEFINED_PALETTES, scanAndMatchBrackets, findEnclosingScope } from "@/lib/json/bracketMatcher";
import { validateJson } from "@/lib/json/validator";
import { formatJson, minifyJson, attemptRepairJson } from "@/lib/json/formatter";
import { computeJsonStatistics } from "@/lib/json/statistics";
import { getJsonPathAtOffset, offsetFromLineAndCol, JsonPathInfo } from "@/lib/json/jsonPath";
import { jsonToXml, jsonToCsv, jsonToYaml, SupportedConverter } from "@/lib/json/converters";
import { SAMPLE_JSON_DOCUMENTS } from "@/lib/json/samples";

const DEFAULT_BRACKET_CONFIG: BracketColorizationConfig = {
  enabled: true,
  showGuides: true,
  highlightActiveGuide: true,
  mode: "nesting",
  bracketTypes: {
    curly: true,
    square: true,
    parentheses: true,
  },
  paletteId: "vscode-default",
  customColors: PREDEFINED_PALETTES[0].colors,
};

const DEFAULT_SETTINGS: EditorSettings = {
  theme: "dark",
  fontSize: 13,
  fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, Monaco, Consolas, monospace",
  tabSize: 2,
  indentType: "spaces",
  indentSpaces: 2,
  wordWrap: "on",
  lineNumbers: "on",
  minimap: false,
  codeFolding: true,
  autoFormat: false,
  autoValidate: true,
  autoSave: true,
  layout: "split-horizontal",
  bracketColorization: DEFAULT_BRACKET_CONFIG,
};

interface EditorState {
  // Documents
  inputJson: string;
  outputJson: string;
  converterOutput: string;
  activeConverter: SupportedConverter;

  // View state
  activeTab: MainViewTab;
  settings: EditorSettings;
  isSettingsOpen: boolean;

  // Analysis state
  validationError: JsonValidationError | null;
  validationHint: string | null;
  isValid: boolean;
  statistics: JsonStatistics | null;

  // Navigation & Inspection
  cursor: CursorPosition;
  currentPathInfo: JsonPathInfo;
  enclosingScopeNesting: number;
  enclosingScopeChar: string | null;
  highlightedLine: number | null; // For jump-to-line requests

  // Tree filter
  treeSearchQuery: string;

  // Persistence status
  hasUnsavedChanges: boolean;
  lastSavedTime: string | null;

  // Notification / Toast
  toastMessage: string | null;

  // Actions
  setInputJson: (text: string) => void;
  setOutputJson: (text: string) => void;
  setActiveTab: (tab: MainViewTab) => void;
  setActiveConverter: (conv: SupportedConverter) => void;
  setLayout: (layout: EditorLayoutMode) => void;
  setTheme: (theme: "dark" | "light") => void;
  setIsSettingsOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<EditorSettings>) => void;
  updateBracketConfig: (partial: Partial<BracketColorizationConfig>) => void;
  resetBracketConfig: () => void;

  // Operations
  formatInput: () => void;
  minifyInput: () => void;
  repairInput: () => void;
  loadSampleById: (sampleId: string) => void;
  clearAll: () => void;
  resetToSample: () => void;
  clearStoredData: () => void;
  saveDocument: () => void;

  // Navigation
  setCursor: (line: number, column: number) => void;
  jumpToPosition: (line: number, column: number) => void;
  setTreeSearchQuery: (query: string) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      inputJson: SAMPLE_JSON_DOCUMENTS[0].json,
      outputJson: SAMPLE_JSON_DOCUMENTS[0].json,
      converterOutput: "",
      activeConverter: "yaml",
      activeTab: "formatter",
      settings: DEFAULT_SETTINGS,
      isSettingsOpen: false,

      validationError: null,
      validationHint: null,
      isValid: true,
      statistics: computeJsonStatistics(SAMPLE_JSON_DOCUMENTS[0].json),

      cursor: { lineNumber: 1, column: 1 },
      currentPathInfo: {
        path: [],
        dotPath: "root",
        jsonPathQuery: "$",
        segments: [{ key: "root", formatted: "root", isIndex: false }],
      },
      enclosingScopeNesting: 0,
      enclosingScopeChar: null,
      highlightedLine: null,
      treeSearchQuery: "",
      hasUnsavedChanges: false,
      lastSavedTime: null,
      toastMessage: null,

      setInputJson: (text: string) => {
        const { settings, activeConverter } = get();

        // Perform validation
        const valResult = validateJson(text);
        const stats = computeJsonStatistics(text);

        // Compute cursor path & scope
        const { cursor } = get();
        const offset = offsetFromLineAndCol(text, cursor.lineNumber, cursor.column);
        const pathInfo = getJsonPathAtOffset(text, offset);

        // Bracket scope
        const scanRes = scanAndMatchBrackets(text, settings.bracketColorization.bracketTypes);
        const scope = findEnclosingScope(scanRes.pairs, offset);

        // Update converter output if in converter view
        let convOut = "";
        if (valResult.isValid && text.trim()) {
          if (activeConverter === "xml") convOut = jsonToXml(text).content;
          else if (activeConverter === "csv") convOut = jsonToCsv(text).content;
          else if (activeConverter === "yaml") convOut = jsonToYaml(text).content;
        }

        let formattedOut = get().outputJson;
        if (settings.autoFormat && valResult.isValid && text.trim()) {
          try {
            formattedOut = formatJson(text, {
              indent: settings.indentType === "tabs" ? "tabs" : settings.indentSpaces,
            });
          } catch {
            // Keep output
          }
        }

        set({
          inputJson: text,
          outputJson: formattedOut,
          isValid: valResult.isValid,
          validationError: valResult.error,
          validationHint: valResult.hint || null,
          statistics: stats,
          currentPathInfo: pathInfo,
          enclosingScopeNesting: scope ? scope.level : 0,
          enclosingScopeChar: scope ? scope.open.char : null,
          converterOutput: convOut,
          hasUnsavedChanges: !settings.autoSave,
        });
      },

      setOutputJson: (text: string) => set({ outputJson: text }),
      setActiveTab: (tab: MainViewTab) => {
        set({ activeTab: tab });
        // Refresh converter or stats if switching
        const { inputJson, activeConverter } = get();
        if (tab === "converters" && inputJson.trim()) {
          if (activeConverter === "xml") set({ converterOutput: jsonToXml(inputJson).content });
          else if (activeConverter === "csv") set({ converterOutput: jsonToCsv(inputJson).content });
          else if (activeConverter === "yaml") set({ converterOutput: jsonToYaml(inputJson).content });
        }
      },

      setActiveConverter: (conv: SupportedConverter) => {
        const { inputJson } = get();
        let convOut = "";
        if (inputJson.trim()) {
          if (conv === "xml") convOut = jsonToXml(inputJson).content;
          else if (conv === "csv") convOut = jsonToCsv(inputJson).content;
          else if (conv === "yaml") convOut = jsonToYaml(inputJson).content;
        }
        set({ activeConverter: conv, converterOutput: convOut });
      },

      setLayout: (layout: EditorLayoutMode) =>
        set((state) => ({ settings: { ...state.settings, layout } })),

      setTheme: (theme: "dark" | "light") =>
        set((state) => ({ settings: { ...state.settings, theme } })),

      setIsSettingsOpen: (open: boolean) => set({ isSettingsOpen: open }),

      updateSettings: (partial: Partial<EditorSettings>) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),

      updateBracketConfig: (partial: Partial<BracketColorizationConfig>) =>
        set((state) => {
          const updated = { ...state.settings.bracketColorization, ...partial };
          if (partial.paletteId && partial.paletteId !== "custom") {
            const pal = PREDEFINED_PALETTES.find((p) => p.id === partial.paletteId);
            if (pal) updated.customColors = pal.colors;
          }
          return {
            settings: {
              ...state.settings,
              bracketColorization: updated,
            },
          };
        }),

      resetBracketConfig: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            bracketColorization: DEFAULT_BRACKET_CONFIG,
          },
        })),

      formatInput: () => {
        const { inputJson, settings } = get();
        try {
          const formatted = formatJson(inputJson, {
            indent: settings.indentType === "tabs" ? "tabs" : settings.indentSpaces,
          });
          get().setInputJson(formatted);
          set({ outputJson: formatted });
          get().showToast("Formatted JSON successfully");
        } catch (err: unknown) {
          get().showToast(`Formatting failed: ${err instanceof Error ? err.message : String(err)}`);
        }
      },

      minifyInput: () => {
        const { inputJson } = get();
        try {
          const minified = minifyJson(inputJson);
          get().setInputJson(minified);
          set({ outputJson: minified });
          get().showToast("Minified JSON successfully");
        } catch (err: unknown) {
          get().showToast(`Minification failed: ${err instanceof Error ? err.message : String(err)}`);
        }
      },

      repairInput: () => {
        const { inputJson } = get();
        try {
          const repaired = attemptRepairJson(inputJson);
          get().setInputJson(repaired);
          set({ outputJson: repaired });
          get().showToast("Repaired JSON syntax issues!");
        } catch (err: unknown) {
          get().showToast(`Repair unsuccessful: ${err instanceof Error ? err.message : String(err)}`);
        }
      },

      loadSampleById: (sampleId: string) => {
        const sample = SAMPLE_JSON_DOCUMENTS.find((s) => s.id === sampleId);
        if (sample) {
          get().setInputJson(sample.json);
          set({ outputJson: sample.json });
          get().showToast(`Loaded "${sample.name}" sample`);
        }
      },

      clearAll: () => {
        set({
          inputJson: "",
          outputJson: "",
          converterOutput: "",
          isValid: true,
          validationError: null,
          validationHint: null,
          statistics: null,
        });
        get().showToast("Cleared editor");
      },

      resetToSample: () => {
        const defaultSample = SAMPLE_JSON_DOCUMENTS[0].json;
        get().setInputJson(defaultSample);
        set({ outputJson: defaultSample });
        get().showToast("Reset to default sample");
      },

      clearStoredData: () => {
        localStorage.removeItem("json-studio-storage");
        set({
          inputJson: SAMPLE_JSON_DOCUMENTS[0].json,
          outputJson: SAMPLE_JSON_DOCUMENTS[0].json,
          hasUnsavedChanges: false,
          lastSavedTime: null,
          settings: DEFAULT_SETTINGS,
        });
        get().showToast("Cleared stored local data");
      },

      saveDocument: () => {
        const { inputJson } = get();
        try {
          const rawStorage = localStorage.getItem("json-studio-storage");
          let parsedStorage: { state?: Record<string, unknown> } = {};
          if (rawStorage) {
            try {
              parsedStorage = JSON.parse(rawStorage);
            } catch {}
          }
          parsedStorage.state = {
            ...parsedStorage.state,
            inputJson,
          };
          localStorage.setItem("json-studio-storage", JSON.stringify(parsedStorage));

          const timeStr = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          set({ hasUnsavedChanges: false, lastSavedTime: timeStr });
          get().showToast("Document saved locally (⌘S)");
        } catch (err: unknown) {
          get().showToast(
            "Failed to save: " + (err instanceof Error ? err.message : "Unknown error")
          );
        }
      },

      setCursor: (lineNumber: number, column: number) => {
        const { inputJson, settings } = get();
        const offset = offsetFromLineAndCol(inputJson, lineNumber, column);
        const pathInfo = getJsonPathAtOffset(inputJson, offset);

        const scanRes = scanAndMatchBrackets(
          inputJson,
          settings.bracketColorization.bracketTypes
        );
        const scope = findEnclosingScope(scanRes.pairs, offset);

        set({
          cursor: { lineNumber, column },
          currentPathInfo: pathInfo,
          enclosingScopeNesting: scope ? scope.level : 0,
          enclosingScopeChar: scope ? scope.open.char : null,
        });
      },

      jumpToPosition: (line: number, column: number) => {
        set({
          activeTab: "formatter",
          highlightedLine: line,
          cursor: { lineNumber: line, column },
        });
        // Clear highlighted line marker after delay
        setTimeout(() => {
          set({ highlightedLine: null });
        }, 1500);
      },

      setTreeSearchQuery: (query: string) => set({ treeSearchQuery: query }),

      showToast: (msg: string) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          if (get().toastMessage === msg) {
            set({ toastMessage: null });
          }
        }, 3000);
      },

      clearToast: () => set({ toastMessage: null }),
    }),
    {
      name: "json-studio-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => {
        let storedInput = state.inputJson;
        if (!state.settings.autoSave && state.hasUnsavedChanges && typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem("json-studio-storage");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed?.state?.inputJson !== undefined) {
                storedInput = parsed.state.inputJson;
              }
            }
          } catch {}
        }
        return {
          inputJson: storedInput,
          settings: state.settings,
          activeTab: state.activeTab,
        };
      },
    }
  )
);

