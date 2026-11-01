"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { SupportedConverter } from "@/lib/json/converters";
import { JsonEditor } from "../editor/JsonEditor";
import Editor from "@monaco-editor/react";
import { DARK_THEME_ID, LIGHT_THEME_ID } from "@/lib/monaco/monacoTheme";
import {
  Copy,
  Check,
  Download,
  FileCode,
  FileSpreadsheet,
  FileType,
} from "lucide-react";

export function JsonConverterView() {
  const {
    inputJson,
    setInputJson,
    activeConverter,
    setActiveConverter,
    converterOutput,
    settings,
    showToast,
  } = useEditorStore();

  const [copied, setCopied] = useState(false);

  const converterOptions: {
    id: SupportedConverter;
    label: string;
    ext: string;
    lang: string;
    icon: React.ReactNode;
  }[] = [
      {
        id: "yaml",
        label: "JSON to YAML",
        ext: ".yaml",
        lang: "yaml",
        icon: <FileType className="w-4 h-4 text-emerald-400" />,
      },
      {
        id: "xml",
        label: "JSON to XML",
        ext: ".xml",
        lang: "xml",
        icon: <FileCode className="w-4 h-4 text-amber-400" />,
      },
      {
        id: "csv",
        label: "JSON to CSV",
        ext: ".csv",
        lang: "plaintext",
        icon: <FileSpreadsheet className="w-4 h-4 text-sky-400" />,
      },
    ];

  const currentOption =
    converterOptions.find((o) => o.id === activeConverter) || converterOptions[0];

  const handleCopy = () => {
    if (!converterOutput) return;
    navigator.clipboard.writeText(converterOutput);
    setCopied(true);
    showToast(`Copied ${activeConverter.toUpperCase()} output`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!converterOutput) return;
    const blob = new Blob([converterOutput], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `output${currentOption.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded output${currentOption.ext}`);
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full w-full min-h-0 bg-slate-950 overflow-hidden">
      {/* Input JSON Editor */}
      <div className="flex-1 flex flex-col h-full min-h-[300px] border-b md:border-b-0 md:border-r border-slate-800">
        <JsonEditor
          value={inputJson}
          onChange={setInputJson}
          title="Source JSON"
        />
      </div>

      {/* Output Converted Side */}
      <div className="flex-1 flex flex-col h-full min-h-[300px]">
        {/* Converter Selector & Actions Toolbar */}
        <div className="h-10 px-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs select-none shrink-0">
          {/* Format Tabs */}
          <div className="flex items-center space-x-1">
            {converterOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setActiveConverter(opt.id)}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-md font-medium transition-all ${activeConverter === opt.id
                  ? "bg-slate-800 text-sky-400 border border-slate-700/60 shadow-xs"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Copy and Download */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Copy Output"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">Copy</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors"
              title="Download Converted File"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download {currentOption.ext}</span>
            </button>
          </div>
        </div>

        {/* Output Monaco Viewer */}
        <div className="flex-1 relative min-h-0 bg-slate-950">
          <Editor
            height="100%"
            language={currentOption.lang}
            value={converterOutput || "// Converter output will appear here"}
            theme={settings.theme === "dark" ? DARK_THEME_ID : LIGHT_THEME_ID}
            options={{
              readOnly: true,
              fontSize: settings.fontSize,
              fontFamily: settings.fontFamily,
              lineNumbers: "on",
              wordWrap: "on",
              minimap: { enabled: false },
              folding: true,
              automaticLayout: true,
              scrollBeyondLastLine: false,
            }}
          />
        </div>
      </div>
    </div>
  );
}

