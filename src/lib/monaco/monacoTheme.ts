import type { Monaco } from "@monaco-editor/react";
import { BracketColorizationConfig, ThemeMode } from "@/types/editor";
import { PREDEFINED_PALETTES } from "../json/bracketMatcher";

export const DARK_THEME_ID = "json-studio-dark";
export const LIGHT_THEME_ID = "json-studio-light";

export function registerMonacoThemes(
  monaco: Monaco,
  bracketConfig: BracketColorizationConfig
) {
  // Resolve colors
  const activePalette =
    PREDEFINED_PALETTES.find((p) => p.id === bracketConfig.paletteId) ||
    PREDEFINED_PALETTES[0];
  const colors = bracketConfig.customColors.length === 6 ? bracketConfig.customColors : activePalette.colors;

  // Build bracket highlight colors
  const bracketColorsDark: Record<string, string> = {
    "editorBracketHighlight.foreground1": colors[0],
    "editorBracketHighlight.foreground2": colors[1],
    "editorBracketHighlight.foreground3": colors[2],
    "editorBracketHighlight.foreground4": colors[3],
    "editorBracketHighlight.foreground5": colors[4],
    "editorBracketHighlight.foreground6": colors[5],
    "editorBracketHighlight.unexpectedBracket.foreground": "#ef4444",

    // Bracket Guides colors
    "editorBracketPairGuide.background1": `${colors[0]}33`,
    "editorBracketPairGuide.background2": `${colors[1]}33`,
    "editorBracketPairGuide.background3": `${colors[2]}33`,
    "editorBracketPairGuide.background4": `${colors[3]}33`,
    "editorBracketPairGuide.background5": `${colors[4]}33`,
    "editorBracketPairGuide.background6": `${colors[5]}33`,

    "editorBracketPairGuide.activeBackground1": `${colors[0]}cc`,
    "editorBracketPairGuide.activeBackground2": `${colors[1]}cc`,
    "editorBracketPairGuide.activeBackground3": `${colors[2]}cc`,
    "editorBracketPairGuide.activeBackground4": `${colors[3]}cc`,
    "editorBracketPairGuide.activeBackground5": `${colors[4]}cc`,
    "editorBracketPairGuide.activeBackground6": `${colors[5]}cc`,

    // Matching bracket border & background
    "editorBracketMatch.background": "#38bdf822",
    "editorBracketMatch.border": "#38bdf8aa",
  };

  const bracketColorsLight: Record<string, string> = {
    "editorBracketHighlight.foreground1": colors[0],
    "editorBracketHighlight.foreground2": colors[1],
    "editorBracketHighlight.foreground3": colors[2],
    "editorBracketHighlight.foreground4": colors[3],
    "editorBracketHighlight.foreground5": colors[4],
    "editorBracketHighlight.foreground6": colors[5],
    "editorBracketHighlight.unexpectedBracket.foreground": "#dc2626",

    "editorBracketPairGuide.background1": `${colors[0]}44`,
    "editorBracketPairGuide.background2": `${colors[1]}44`,
    "editorBracketPairGuide.background3": `${colors[2]}44`,
    "editorBracketPairGuide.background4": `${colors[3]}44`,
    "editorBracketPairGuide.background5": `${colors[4]}44`,
    "editorBracketPairGuide.background6": `${colors[5]}44`,

    "editorBracketPairGuide.activeBackground1": `${colors[0]}dd`,
    "editorBracketPairGuide.activeBackground2": `${colors[1]}dd`,
    "editorBracketPairGuide.activeBackground3": `${colors[2]}dd`,
    "editorBracketPairGuide.activeBackground4": `${colors[3]}dd`,
    "editorBracketPairGuide.activeBackground5": `${colors[4]}dd`,
    "editorBracketPairGuide.activeBackground6": `${colors[5]}dd`,

    "editorBracketMatch.background": "#0284c718",
    "editorBracketMatch.border": "#0284c788",
  };

  monaco.editor.defineTheme(DARK_THEME_ID, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "string.key.json", foreground: "7dd3fc" }, // Sky blue for keys
      { token: "string.value.json", foreground: "a7f3d0" }, // Mint for string values
      { token: "number", foreground: "fcd34d" }, // Amber for numbers
      { token: "keyword.json", foreground: "f472b6" }, // True / False / Null
      { token: "delimiter", foreground: "94a3b8" }, // Commas & colons
    ],
    colors: {
      "editor.background": "#0b0f17",
      "editor.foreground": "#e2e8f0",
      "editor.lineHighlightBackground": "#1e293b40",
      "editorLineNumber.foreground": "#475569",
      "editorLineNumber.activeForeground": "#94a3b8",
      "editorGutter.background": "#0b0f17",
      "editorCursor.foreground": "#38bdf8",
      "editor.selectionBackground": "#38bdf830",
      "editor.inactiveSelectionBackground": "#38bdf818",
      ...bracketColorsDark,
    },
  });

  monaco.editor.defineTheme(LIGHT_THEME_ID, {
    base: "vs",
    inherit: true,
    rules: [
      { token: "string.key.json", foreground: "0369a1" }, // Deep ocean blue
      { token: "string.value.json", foreground: "047857" }, // Emerald green
      { token: "number", foreground: "b45309" }, // Deep amber
      { token: "keyword.json", foreground: "be185d" }, // Berry pink
      { token: "delimiter", foreground: "64748b" }, // Slate
    ],
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#1e293b",
      "editor.lineHighlightBackground": "#f1f5f980",
      "editorLineNumber.foreground": "#94a3b8",
      "editorLineNumber.activeForeground": "#334155",
      "editorGutter.background": "#ffffff",
      "editorCursor.foreground": "#0284c7",
      "editor.selectionBackground": "#0284c725",
      "editor.inactiveSelectionBackground": "#0284c715",
      ...bracketColorsLight,
    },
  });
}

