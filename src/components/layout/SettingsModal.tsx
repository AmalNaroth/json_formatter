"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { PREDEFINED_PALETTES } from "@/lib/json/bracketMatcher";
import {
  X,
  Palette,
  Sliders,
  Database,
  RotateCcw,
  Check,
  Code2,
  Trash2,
  HelpCircle,
} from "lucide-react";

export function SettingsModal() {
  const {
    settings,
    isSettingsOpen,
    setIsSettingsOpen,
    updateSettings,
    updateBracketConfig,
    resetBracketConfig,
    clearStoredData,
    showToast,
  } = useEditorStore();

  const [activeTab, setActiveTab] = useState<"brackets" | "editor" | "privacy">("brackets");

  if (!isSettingsOpen) return null;

  const bracketConfig = settings.bracketColorization;

  const handleCustomColorChange = (index: number, newColor: string) => {
    const newColors = [...bracketConfig.customColors];
    newColors[index] = newColor;
    updateBracketConfig({
      paletteId: "custom",
      customColors: newColors,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="fixed inset-0"
        onClick={() => setIsSettingsOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] z-10 text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-semibold">Preferences & Editor Settings</h2>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-900/60">
          <button
            onClick={() => setActiveTab("brackets")}
            className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all ${activeTab === "brackets"
                ? "border-sky-500 text-sky-400 bg-slate-800/40"
                : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
          >
            <Palette className="w-4 h-4" />
            <span>Bracket Colorization (VS Code)</span>
          </button>
          <button
            onClick={() => setActiveTab("editor")}
            className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all ${activeTab === "editor"
                ? "border-sky-500 text-sky-400 bg-slate-800/40"
                : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
          >
            <Code2 className="w-4 h-4" />
            <span>General Editor</span>
          </button>
          <button
            onClick={() => setActiveTab("privacy")}
            className={`flex items-center space-x-2 py-3 px-3 text-xs font-medium border-b-2 transition-all ${activeTab === "privacy"
                ? "border-sky-500 text-sky-400 bg-slate-800/40"
                : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
          >
            <Database className="w-4 h-4" />
            <span>Persistence & Privacy</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* BRACKET PAIR COLORIZATION TAB */}
          {activeTab === "brackets" && (
            <div className="space-y-6">
              {/* Feature intro */}
              <div className="p-3.5 rounded-lg bg-sky-950/30 border border-sky-800/40 text-slate-300">
                <p className="font-medium text-sky-300 mb-1 flex items-center gap-1.5">
                  <Palette className="w-4 h-4" /> VS Code-Style Bracket Pair Colorization
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Colorizes nested brackets `{ }`, `[ ]`, and `( )` based on nesting depth with matching indentation guides, matching bracket highlighting, and unmatched bracket alerts.
                </p>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:bg-slate-800/80 transition-colors">
                  <div>
                    <span className="font-medium block text-slate-200">
                      Enable Bracket Colorization
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Color brackets according to depth
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={bracketConfig.enabled}
                    onChange={(e) => updateBracketConfig({ enabled: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 focus:ring-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:bg-slate-800/80 transition-colors">
                  <div>
                    <span className="font-medium block text-slate-200">
                      Show Bracket Pair Guides
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Vertical indentation lines matching bracket colors
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={bracketConfig.showGuides}
                    onChange={(e) => updateBracketConfig({ showGuides: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 focus:ring-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>
              </div>

              {/* Colorization Mode */}
              <div className="space-y-2">
                <label className="font-medium text-slate-300 block">
                  Colorization Assignment Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updateBracketConfig({ mode: "nesting" })}
                    className={`p-3 rounded-lg border text-left transition-all ${bracketConfig.mode === "nesting"
                        ? "border-sky-500 bg-sky-950/20 text-sky-300"
                        : "border-slate-800 bg-slate-800/30 text-slate-400 hover:bg-slate-800/60"
                      }`}
                  >
                    <span className="font-medium block text-slate-200">
                      By Nesting Level (Standard)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Depth 1, 2, 3 receive sequential colors
                    </span>
                  </button>

                  <button
                    onClick={() => updateBracketConfig({ mode: "bracketType" })}
                    className={`p-3 rounded-lg border text-left transition-all ${bracketConfig.mode === "bracketType"
                        ? "border-sky-500 bg-sky-950/20 text-sky-300"
                        : "border-slate-800 bg-slate-800/30 text-slate-400 hover:bg-slate-800/60"
                      }`}
                  >
                    <span className="font-medium block text-slate-200">
                      Independent Pool by Bracket Type
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Separate color cycles for {"{}"} and []
                    </span>
                  </button>
                </div>
              </div>

              {/* Supported Bracket Types */}
              <div className="space-y-2">
                <label className="font-medium text-slate-300 block">
                  Colorized Bracket Delimiters
                </label>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bracketConfig.bracketTypes.curly}
                      onChange={(e) =>
                        updateBracketConfig({
                          bracketTypes: {
                            ...bracketConfig.bracketTypes,
                            curly: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                    />
                    <span className="font-mono text-slate-200">Curly Brackets {"{ }"}</span>
                  </label>

                  <label className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bracketConfig.bracketTypes.square}
                      onChange={(e) =>
                        updateBracketConfig({
                          bracketTypes: {
                            ...bracketConfig.bracketTypes,
                            square: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                    />
                    <span className="font-mono text-slate-200">Square Brackets [ ]</span>
                  </label>

                  <label className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bracketConfig.bracketTypes.parentheses}
                      onChange={(e) =>
                        updateBracketConfig({
                          bracketTypes: {
                            ...bracketConfig.bracketTypes,
                            parentheses: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                    />
                    <span className="font-mono text-slate-200">Parentheses ( )</span>
                  </label>
                </div>
              </div>

              {/* Predefined Palettes */}
              <div className="space-y-2">
                <label className="font-medium text-slate-300 block">
                  Color Palettes
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PREDEFINED_PALETTES.map((pal) => (
                    <button
                      key={pal.id}
                      onClick={() =>
                        updateBracketConfig({
                          paletteId: pal.id,
                          customColors: pal.colors,
                        })
                      }
                      className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${bracketConfig.paletteId === pal.id
                          ? "border-sky-500 bg-slate-800 text-sky-300"
                          : "border-slate-800 bg-slate-800/40 text-slate-300 hover:bg-slate-800/70"
                        }`}
                    >
                      <span className="font-medium">{pal.name}</span>
                      <div className="flex items-center space-x-1">
                        {pal.colors.map((c, i) => (
                          <div
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-black/40 shadow-xs"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Individual Level Color Configuration */}
              <div className="space-y-3 p-4 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-300">
                    Nesting Depth Colors (Levels 1–6)
                  </span>
                  <button
                    onClick={resetBracketConfig}
                    className="flex items-center space-x-1 text-xs text-sky-400 hover:text-sky-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Colors</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {bracketConfig.customColors.map((color, idx) => (
                    <div
                      key={idx}
                      className="flex items-center space-x-2.5 bg-slate-900 p-2 rounded-lg border border-slate-800"
                    >
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => handleCustomColorChange(idx, e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-200">
                          Level {idx + 1}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 uppercase">
                          {color}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* GENERAL EDITOR SETTINGS TAB */}
          {activeTab === "editor" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Font Size */}
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Font Size (px)</label>
                  <select
                    value={settings.fontSize}
                    onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    {[11, 12, 13, 14, 15, 16, 18, 20].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}px {sz === 13 && "(Default)"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tab Size / Indentation */}
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Indentation Width</label>
                  <select
                    value={
                      settings.indentType === "tabs"
                        ? "tabs"
                        : String(settings.indentSpaces)
                    }
                    onChange={(e) => {
                      if (e.target.value === "tabs") {
                        updateSettings({ indentType: "tabs" });
                      } else {
                        updateSettings({
                          indentType: "spaces",
                          indentSpaces: Number(e.target.value),
                          tabSize: Number(e.target.value),
                        });
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="2">2 Spaces (Standard)</option>
                    <option value="3">3 Spaces</option>
                    <option value="4">4 Spaces</option>
                    <option value="tabs">Tabs</option>
                  </select>
                </div>

                {/* Word Wrap */}
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Word Wrap</label>
                  <select
                    value={settings.wordWrap}
                    onChange={(e) => updateSettings({ wordWrap: e.target.value as "on" | "off" })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="on">On (Wrap lines to viewport)</option>
                    <option value="off">Off (Horizontal scrolling)</option>
                  </select>
                </div>

                {/* Line Numbers */}
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Line Numbers</label>
                  <select
                    value={settings.lineNumbers}
                    onChange={(e) =>
                      updateSettings({ lineNumbers: e.target.value as "on" | "off" | "relative" })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="on">On</option>
                    <option value="off">Off</option>
                    <option value="relative">Relative</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-medium text-slate-200 block">Monaco Minimap</span>
                    <span className="text-[11px] text-slate-400">
                      Display document overview minimap in editor
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.minimap}
                    onChange={(e) => updateSettings({ minimap: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-medium text-slate-200 block">Code Folding</span>
                    <span className="text-[11px] text-slate-400">
                      Fold and unfold objects/arrays with gutter icons
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.codeFolding}
                    onChange={(e) => updateSettings({ codeFolding: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-medium text-slate-200 block">Auto-Format Output</span>
                    <span className="text-[11px] text-slate-400">
                      Format valid JSON automatically while editing
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoFormat}
                    onChange={(e) => updateSettings({ autoFormat: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-800 cursor-pointer">
                  <div>
                    <span className="font-medium text-slate-200 block">Auto-Save Working Document</span>
                    <span className="text-[11px] text-slate-400">
                      Automatically persist edits to local storage as you type
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => updateSettings({ autoSave: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700"
                  />
                </label>
              </div>
            </div>
          )}

          {/* PERSISTENCE & PRIVACY TAB */}
          {activeTab === "privacy" && (
            <div className="space-y-5">
              <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-800/40 text-slate-300 space-y-2">
                <div className="flex items-center space-x-2 text-emerald-400 font-semibold">
                  <Database className="w-4 h-4" />
                  <span>100% Client-Side Privacy Guarantee</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  All JSON parsing, validation, formatting, bracket colorization, and conversions occur entirely in your browser using client-side JavaScript. No document content is ever sent over the network or stored on external servers.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-medium text-slate-200 block">
                      Auto-Save Working Document
                    </span>
                    <span className="text-[11px] text-slate-400">
                      When enabled, your JSON edits are automatically saved to local storage so you never lose work on refresh.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => updateSettings({ autoSave: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700 ml-4 shrink-0"
                  />
                </label>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                <span className="font-medium text-slate-200 block">
                  Session & Storage Management
                </span>
                <p className="text-[11px] text-slate-400">
                  Your last working document and preferences are stored in your browser&apos;s local storage so you don&apos;t lose work on page refresh.
                </p>
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to clear stored session data? This resets the document and settings to default.")) {
                      clearStoredData();
                      setIsSettingsOpen(false);
                    }
                  }}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All Stored Session Data</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-slate-800 bg-slate-950/50">
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs shadow-md shadow-sky-600/20 transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

