"use client";

import React, { useEffect, useRef, useState } from "react";
import Editor, { Monaco, OnMount } from "@monaco-editor/react";
import { useEditorStore } from "@/store/editorStore";
import {
  registerMonacoThemes,
  DARK_THEME_ID,
  LIGHT_THEME_ID,
} from "@/lib/monaco/monacoTheme";
import { scanAndMatchBrackets } from "@/lib/json/bracketMatcher";

interface JsonEditorProps {
  value: string;
  onChange?: (val: string) => void;
  readOnly?: boolean;
  title?: string;
  badge?: React.ReactNode;
}

type MonacoEditorInstance = Parameters<OnMount>[0];

export function JsonEditor({
  value,
  onChange,
  readOnly = false,
  title,
  badge,
}: JsonEditorProps) {
  const editorRef = useRef<MonacoEditorInstance | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const decorationsRef = useRef<string[]>([]);

  const {
    settings,
    validationError,
    cursor,
    setCursor,
    highlightedLine,
    saveDocument,
    showToast,
  } = useEditorStore();

  const [isDragOver, setIsDragOver] = useState(false);

  // Re-register and apply theme whenever theme or bracket palette changes
  useEffect(() => {
    if (monacoRef.current) {
      registerMonacoThemes(monacoRef.current, settings.bracketColorization);
      const themeId = settings.theme === "dark" ? DARK_THEME_ID : LIGHT_THEME_ID;
      monacoRef.current.editor.setTheme(themeId);
    }
  }, [settings.theme, settings.bracketColorization]);

  // Jump to highlighted line and column if requested
  useEffect(() => {
    if (highlightedLine && editorRef.current) {
      editorRef.current.revealLineInCenter(highlightedLine);
      editorRef.current.setPosition({
        lineNumber: highlightedLine,
        column: cursor.column || 1,
      });
      editorRef.current.focus();
    }
  }, [highlightedLine, cursor.column]);

  // Update error markers in Monaco editor
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current || readOnly) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    if (validationError) {
      const markers = [
        {
          severity: monacoRef.current.MarkerSeverity.Error,
          startLineNumber: validationError.line,
          startColumn: validationError.column,
          endLineNumber: validationError.line,
          endColumn: validationError.column + 1,
          message: validationError.message,
        },
      ];
      monacoRef.current.editor.setModelMarkers(model, "json-validator", markers);
    } else {
      monacoRef.current.editor.setModelMarkers(model, "json-validator", []);
    }
  }, [validationError, readOnly]);

  // Advanced unmatched bracket decoration
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current || readOnly) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const scan = scanAndMatchBrackets(value, settings.bracketColorization.bracketTypes);

    // Decorate unmatched brackets if any
    const newDecorations = scan.unmatched.map((token) => ({
      range: new monaco.Range(token.line, token.column, token.line, token.column + 1),
      options: {
        isWholeLine: false,
        className: "unmatched-bracket-highlight",
        hoverMessage: {
          value: `⚠️ **Unmatched Bracket**: ${token.char} has no corresponding ${token.isOpen ? "closing" : "opening"
            } bracket`,
        },
        overviewRuler: {
          color: "#ef4444",
          position: monaco.editor.OverviewRulerLane.Right,
        },
      },
    }));

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      newDecorations
    );
  }, [value, settings.bracketColorization.bracketTypes, readOnly]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    registerMonacoThemes(monaco, settings.bracketColorization);
    const themeId = settings.theme === "dark" ? DARK_THEME_ID : LIGHT_THEME_ID;
    monaco.editor.setTheme(themeId);

    // Bind Ctrl+S / Cmd+S within Monaco editor focus context
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      saveDocument();
    });

    // Track cursor movement only for editable editor instance
    if (!readOnly) {
      editor.onDidChangeCursorPosition((e) => {
        setCursor(e.position.lineNumber, e.position.column);
      });
    }

    // Immediately handle pending jump-to-line if set during mount
    if (highlightedLine) {
      editor.revealLineInCenter(highlightedLine);
      editor.setPosition({
        lineNumber: highlightedLine,
        column: cursor.column || 1,
      });
      editor.focus();
    }
  };

  // Drag and drop file loading directly on editor area
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file && onChange) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text !== undefined) {
          onChange(text);
          showToast(`Dropped "${file.name}"`);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div
      className="flex-1 flex flex-col h-full w-full relative min-h-0 bg-slate-950 overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Editor Header / Title bar */}
      {title && (
        <div className="h-7 px-3 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs select-none shrink-0 font-medium text-slate-300">
          <div className="flex items-center space-x-2">
            <span>{title}</span>
            {badge}
          </div>
          {readOnly && (
            <span className="text-[10px] text-slate-500 font-mono uppercase bg-slate-800 px-1.5 py-0.5 rounded">
              Read-Only
            </span>
          )}
        </div>
      )}

      {/* Monaco Container */}
      <div className="flex-1 relative min-h-0">
        <Editor
          height="100%"
          language="json"
          value={value}
          onChange={(newVal) => {
            if (onChange && newVal !== undefined) {
              onChange(newVal);
            }
          }}
          onMount={handleEditorMount}
          theme={settings.theme === "dark" ? DARK_THEME_ID : LIGHT_THEME_ID}
          options={{
            readOnly,
            domReadOnly: readOnly,
            fontSize: settings.fontSize,
            fontFamily: settings.fontFamily,
            tabSize: settings.tabSize,
            insertSpaces: settings.indentType === "spaces",
            lineNumbers: settings.lineNumbers,
            wordWrap: settings.wordWrap,
            minimap: { enabled: settings.minimap },
            folding: settings.codeFolding,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderLineHighlight: "all",
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            // Advanced bracket pair colorization options
            bracketPairColorization: {
              enabled: settings.bracketColorization.enabled,
              independentColorPoolPerBracketType:
                settings.bracketColorization.mode === "bracketType",
            },
            guides: {
              bracketPairs: settings.bracketColorization.showGuides
                ? "active"
                : false,
              bracketPairsHorizontal: settings.bracketColorization.showGuides
                ? "active"
                : false,
              highlightActiveBracketPair:
                settings.bracketColorization.highlightActiveGuide,
              indentation: true,
            },
            matchBrackets: "always",
            fixedOverflowWidgets: true,
          }}
        />

        {/* Drag & Drop Overlay */}
        {isDragOver && (
          <div className="absolute inset-0 bg-sky-950/80 border-2 border-dashed border-sky-400 flex items-center justify-center z-30 pointer-events-none">
            <div className="text-center text-sky-200">
              <p className="font-semibold text-base">Drop JSON file here</p>
              <p className="text-xs text-sky-400 mt-1">Loads instantly</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

