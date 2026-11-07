"use client";

import React, { useRef, useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { formatJson, minifyJson } from "@/lib/json/formatter";
import {
  Sparkles,
  Minimize2,
  Copy,
  Check,
  Download,
  Upload,
  Trash2,
  Wrench,
  AlignLeft,
  ChevronDown,
  Save,
} from "lucide-react";

interface EditorToolbarProps {
  onUndo?: () => void;
  onRedo?: () => void;
}

export function EditorToolbar({}: EditorToolbarProps = {}) {
  const {
    inputJson,
    formatInput,
    minifyInput,
    repairInput,
    clearAll,
    saveDocument,
    hasUnsavedChanges,
    setInputJson,
    settings,
    updateSettings,
    showToast,
  } = useEditorStore();

  const [copied, setCopied] = useState(false);
  const [indentMenuOpen, setIndentMenuOpen] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = () => {
    if (!inputJson) return;
    navigator.clipboard.writeText(inputJson);
    setCopied(true);
    showToast("Copied JSON to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content !== undefined) {
        setInputJson(content);
        showToast(`Loaded "${file.name}" (${(file.size / 1024).toFixed(1)} KB)`);
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownload = (type: "formatted" | "minified") => {
    if (!inputJson) return;
    let content = inputJson;
    let filename = "document.json";

    if (type === "minified") {
      try {
        content = minifyJson(inputJson);
        filename = "document.min.json";
      } catch {
        content = inputJson;
      }
    } else if (type === "formatted") {
      try {
        content = formatJson(inputJson, {
          indent: settings.indentType === "tabs" ? "tabs" : settings.indentSpaces,
        });
        filename = "document.json";
      } catch {
        content = inputJson;
      }
    }

    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  };

  return (
    <div className="h-10 border-b border-slate-800/80 bg-[#0c111d]/90 px-3 flex items-center justify-between select-none z-10 shrink-0 text-xs backdrop-blur-xs">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt,application/json"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Primary Actions (Left) */}
      <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
        {/* Format / Beautify */}
        <button
          onClick={formatInput}
          className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white font-medium shadow-xs shadow-sky-600/30 transition-all active:scale-[0.98]"
          title="Format / Beautify JSON"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Format</span>
        </button>

        {/* Minify */}
        <button
          onClick={minifyInput}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750 hover:border-slate-700 transition-colors active:scale-[0.98]"
          title="Minify / Compact into single line"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Minify</span>
        </button>

        {/* Repair */}
        <button
          onClick={repairInput}
          className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-amber-950/40 hover:bg-amber-950/70 text-amber-300 border border-amber-900/60 hover:border-amber-700 transition-colors active:scale-[0.98]"
          title="Attempt Auto-Repair for unquoted keys, trailing commas, single quotes"
        >
          <Wrench className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Fix Errors</span>
        </button>

        <div className="w-[1px] h-4 bg-slate-800 mx-1 shrink-0" />

        {/* Indentation Selector */}
        <div className="relative">
          <button
            onClick={() => setIndentMenuOpen(!indentMenuOpen)}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750 hover:border-slate-700 transition-colors"
            title="Configure Indentation"
          >
            <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {settings.indentType === "tabs"
                ? "Tabs"
                : `${settings.indentSpaces} Spaces`}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {indentMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIndentMenuOpen(false)}
              />
              <div className="absolute left-0 mt-1 w-36 bg-[#0d1322] border border-slate-800 rounded-lg shadow-xl shadow-black/60 z-40 py-1 text-xs">
                {[
                  { label: "2 Spaces", spaces: 2, type: "spaces" as const },
                  { label: "3 Spaces", spaces: 3, type: "spaces" as const },
                  { label: "4 Spaces", spaces: 4, type: "spaces" as const },
                  { label: "Tabs", spaces: 2, type: "tabs" as const },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => {
                      updateSettings({
                        indentType: opt.type,
                        indentSpaces: opt.spaces,
                        tabSize: opt.spaces,
                      });
                      setIndentMenuOpen(false);
                      // Auto-format with new indentation
                      setTimeout(formatInput, 50);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center justify-between ${settings.indentType === opt.type &&
                      (opt.type === "tabs" || settings.indentSpaces === opt.spaces)
                      ? "text-sky-400 font-medium"
                      : "text-slate-300"
                      }`}
                  >
                    <span>{opt.label}</span>
                    {settings.indentType === opt.type &&
                      (opt.type === "tabs" ||
                        settings.indentSpaces === opt.spaces) && (
                        <Check className="w-3 h-3" />
                      )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Secondary Actions (Right) */}
      <div className="flex items-center space-x-1 sm:space-x-1.5 shrink-0">
        {/* Save button */}
        <button
          onClick={saveDocument}
          className={`flex items-center space-x-1 px-2 py-1 rounded transition-colors ${
            !settings.autoSave && hasUnsavedChanges
              ? "bg-amber-950/70 hover:bg-amber-900/80 text-amber-300 border border-amber-800/80"
              : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          }`}
          title={
            settings.autoSave
              ? "Auto-Save is ON (Edits persist automatically. Click to save now / ⌘S)"
              : "Save document locally (⌘S / Ctrl+S)"
          }
        >
          <Save
            className={`w-3.5 h-3.5 ${
              !settings.autoSave && hasUnsavedChanges
                ? "text-amber-400"
                : "text-slate-400"
            }`}
          />
          <span className="hidden sm:inline">
            {!settings.autoSave && hasUnsavedChanges ? "Save*" : "Save"}
          </span>
        </button>

        {/* Copy */}
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors"
          title="Copy JSON to clipboard"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">Copy</span>
        </button>

        {/* Upload File */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors"
          title="Upload .json file from disk"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* Download Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDownloadMenuOpen(!downloadMenuOpen)}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors"
            title="Download JSON file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Download</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {downloadMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setDownloadMenuOpen(false)}
              />
              <div className="absolute right-0 mt-1 w-44 bg-[#0d1322] border border-slate-800 rounded-lg shadow-xl shadow-black/60 z-40 py-1 text-xs">
                <button
                  onClick={() => {
                    handleDownload("formatted");
                    setDownloadMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-300"
                >
                  Download Formatted (.json)
                </button>
                <button
                  onClick={() => {
                    handleDownload("minified");
                    setDownloadMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-300"
                >
                  Download Minified (.min.json)
                </button>
              </div>
            </>
          )}
        </div>

        {/* Clear Editor */}
        <button
          onClick={clearAll}
          className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          title="Clear editor"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

