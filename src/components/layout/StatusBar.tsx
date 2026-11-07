"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { formatBytes } from "@/lib/utils";
import { PREDEFINED_PALETTES } from "@/lib/json/bracketMatcher";
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  AlignLeft,
  Save,
} from "lucide-react";

export function StatusBar() {
  const {
    cursor,
    currentPathInfo,
    enclosingScopeNesting,
    enclosingScopeChar,
    isValid,
    validationError,
    statistics,
    settings,
    hasUnsavedChanges,
    saveDocument,
    jumpToPosition,
    showToast,
  } = useEditorStore();

  const [copiedPath, setCopiedPath] = useState(false);

  // Determine current nesting bracket color for visual indicator
  const activePalette =
    PREDEFINED_PALETTES.find((p) => p.id === settings.bracketColorization.paletteId) ||
    PREDEFINED_PALETTES[0];
  const colors =
    settings.bracketColorization.customColors.length === 6
      ? settings.bracketColorization.customColors
      : activePalette.colors;

  const currentBracketColor =
    enclosingScopeNesting > 0
      ? colors[(enclosingScopeNesting - 1) % colors.length]
      : null;

  const handleCopyPath = () => {
    if (!currentPathInfo.dotPath) return;
    navigator.clipboard.writeText(currentPathInfo.dotPath);
    setCopiedPath(true);
    showToast(`Copied JSON path: ${currentPathInfo.dotPath}`);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const handleJumpToError = () => {
    if (validationError) {
      jumpToPosition(validationError.line, validationError.column);
    }
  };

  return (
    <footer className="h-7 bg-[#0a0e17] border-t border-slate-800/80 text-[11px] text-slate-400 px-3 flex items-center justify-between select-none z-20 shrink-0 font-mono">
      {/* Left side: Path breadcrumbs & Enclosing Scope */}
      <div className="flex items-center space-x-3 overflow-x-auto no-scrollbar py-0.5">
        {/* Enclosing bracket nesting level badge */}
        {enclosingScopeNesting > 0 && settings.bracketColorization.enabled && (
          <div
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60"
            title={`Current Scope Nesting Depth: Level ${enclosingScopeNesting}`}
          >
            <div
              className="w-2 h-2 rounded-full shadow-sm animate-pulse"
              style={{ backgroundColor: currentBracketColor || "#38bdf8" }}
            />
            <span className="font-semibold text-slate-200">
              Level {enclosingScopeNesting}
            </span>
            <span className="text-slate-500 font-sans text-[10px]">
              {enclosingScopeChar === "{"
                ? "{ }"
                : enclosingScopeChar === "["
                ? "[ ]"
                : "( )"}
            </span>
          </div>
        )}

        {/* JSON Path Breadcrumb with Copy */}
        <div className="flex items-center space-x-1.5 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800/80 max-w-[280px] sm:max-w-md lg:max-w-lg truncate">
          <span className="text-slate-500 shrink-0">Path:</span>
          <span className="text-sky-300 font-medium truncate select-text">
            {currentPathInfo.dotPath || "root"}
          </span>
          <button
            onClick={handleCopyPath}
            className="p-0.5 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors shrink-0"
            title="Copy JSON Path (dot notation)"
          >
            {copiedPath ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Right side: Cursor, Indent, Size & Validation Status */}
      <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
        {/* Auto-Save Status */}
        {settings.autoSave ? (
          <div
            className="hidden lg:flex items-center space-x-1 text-slate-400"
            title="Auto-Save is active: your edits are automatically saved to local storage."
          >
            <Save className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px]">Auto-Save: ON</span>
          </div>
        ) : (
          <button
            onClick={saveDocument}
            className={`flex items-center space-x-1 px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              hasUnsavedChanges
                ? "text-amber-300 bg-amber-950/60 border border-amber-800/60 hover:bg-amber-900/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Auto-Save is OFF. Click or press ⌘S to save document."
          >
            <Save
              className={`w-3 h-3 ${
                hasUnsavedChanges ? "text-amber-400 animate-pulse" : "text-slate-400"
              }`}
            />
            <span className="text-[10px]">
              {hasUnsavedChanges ? "Unsaved (⌘S)" : "Saved"}
            </span>
          </button>
        )}

        {/* Validation Status */}
        {isValid ? (
          <div className="flex items-center space-x-1 text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded">
            <CheckCircle2 className="w-3 h-3" />
            <span className="hidden sm:inline">Valid JSON</span>
          </div>
        ) : (
          <button
            onClick={handleJumpToError}
            className="flex items-center space-x-1 text-rose-400 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800/60 px-2 py-0.5 rounded transition-colors cursor-pointer"
            title="Click to jump to error position in editor"
          >
            <AlertCircle className="w-3 h-3 animate-pulse" />
            <span>
              Ln {validationError?.line || 1}, Col {validationError?.column || 1}
            </span>
          </button>
        )}

        {/* Cursor Position */}
        <div className="text-slate-300">
          <span>Ln {cursor.lineNumber}</span>, <span>Col {cursor.column}</span>
        </div>

        {/* Indent style */}
        <div className="hidden md:flex items-center space-x-1 text-slate-400">
          <AlignLeft className="w-3 h-3" />
          <span>
            {settings.indentType === "tabs"
              ? "Tabs"
              : `Spaces: ${settings.indentSpaces}`}
          </span>
        </div>

        {/* File Size / Chars */}
        {statistics && (
          <div className="hidden lg:flex items-center space-x-2 text-slate-400">
            <span>{formatBytes(statistics.byteSize)}</span>
            <span className="text-slate-600">•</span>
            <span>{statistics.lineCount} lines</span>
          </div>
        )}
      </div>
    </footer>
  );
}

