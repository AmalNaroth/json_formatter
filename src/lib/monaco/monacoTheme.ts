import type { Monaco } from "@monaco-editor/react";
import { BracketColorizationConfig } from "@/types/editor";
import { PREDEFINED_PALETTES } from "../json/bracketMatcher";

export const DARK_THEME_ID = "json-studio-dark";

export function registerMonacoThemes(
  monaco: Monaco,
  bracketConfig: BracketColorizationConfig
) {
  // Resolve colors
  const activePalette =
    PREDEFINED_PALETTES.find((p) => p.id === bracketConfig.paletteId) ||
    PREDEFINED_PALETTES[0];
  const colors =
    bracketConfig.customColors.length === 6 ? bracketConfig.customColors : activePalette.colors;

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
    "editorBracketPairGuide.background1": `${colors[0]}28`,
    "editorBracketPairGuide.background2": `${colors[1]}28`,
    "editorBracketPairGuide.background3": `${colors[2]}28`,
    "editorBracketPairGuide.background4": `${colors[3]}28`,
    "editorBracketPairGuide.background5": `${colors[4]}28`,
    "editorBracketPairGuide.background6": `${colors[5]}28`,

    "editorBracketPairGuide.activeBackground1": `${colors[0]}cc`,
    "editorBracketPairGuide.activeBackground2": `${colors[1]}cc`,
    "editorBracketPairGuide.activeBackground3": `${colors[2]}cc`,
    "editorBracketPairGuide.activeBackground4": `${colors[3]}cc`,
    "editorBracketPairGuide.activeBackground5": `${colors[4]}cc`,
    "editorBracketPairGuide.activeBackground6": `${colors[5]}cc`,

    // Matching bracket border & background
    "editorBracketMatch.background": "#38bdf825",
    "editorBracketMatch.border": "#38bdf8bb",
  };

  monaco.editor.defineTheme(DARK_THEME_ID, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "string.key.json", foreground: "38bdf8" }, // Vibrant Sky Blue for keys
      { token: "string.value.json", foreground: "34d399" }, // Emerald Mint for string values
      { token: "number", foreground: "fbbf24" }, // Warm Amber Gold for numbers
      { token: "keyword.json", foreground: "f472b6" }, // Radiant Rose for true / false / null
      { token: "delimiter", foreground: "94a3b8" }, // Commas & colons
    ],
    colors: {
      "editor.background": "#0a0e17",
      "editor.foreground": "#e2e8f0",
      "editor.lineHighlightBackground": "#131c2e55",
      "editorLineNumber.foreground": "#3b4559",
      "editorLineNumber.activeForeground": "#38bdf8",
      "editorGutter.background": "#0a0e17",
      "editorCursor.foreground": "#38bdf8",
      "editor.selectionBackground": "#0284c738",
      "editor.inactiveSelectionBackground": "#0284c718",
      "editorWhitespace.foreground": "#1e293b66",
      "editorIndentGuide.background1": "#1e293b55",
      "editorIndentGuide.activeBackground1": "#38bdf866",
      ...bracketColorsDark,
    },
  });
}
