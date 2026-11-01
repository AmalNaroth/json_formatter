"use client";

import React from "react";
import { useEditorStore } from "@/store/editorStore";
import { JsonEditor } from "./JsonEditor";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Wrench,
  Check,
  FileCheck2,
  Code,
  Sparkles,
} from "lucide-react";

export function JsonValidatorView() {
  const {
    inputJson,
    setInputJson,
    isValid,
    validationError,
    validationHint,
    repairInput,
    jumpToPosition,
    statistics,
  } = useEditorStore();

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full w-full min-h-0 bg-slate-950 overflow-hidden">
      {/* Editor Side */}
      <div className="flex-1 flex flex-col h-full min-h-[300px] border-b md:border-b-0 md:border-r border-slate-800">
        <JsonEditor
          value={inputJson}
          onChange={setInputJson}
          title="JSON Source"
          badge={
            isValid ? (
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Check className="w-3 h-3" /> Valid
              </span>
            ) : (
              <span className="text-[10px] text-rose-400 bg-rose-950/60 border border-rose-800/60 px-1.5 py-0.5 rounded flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Error
              </span>
            )
          }
        />
      </div>

      {/* Diagnostics / Report Side */}
      <div className="w-full md:w-96 flex flex-col h-full bg-slate-900/60 p-4 overflow-y-auto space-y-4 shrink-0 text-xs">
        {/* Status Header Card */}
        <div
          className={`p-4 rounded-xl border flex items-start space-x-3 ${
            isValid
              ? "bg-emerald-950/20 border-emerald-800/50 text-emerald-300"
              : "bg-rose-950/30 border-rose-800/50 text-rose-300"
          }`}
        >
          {isValid ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <h3 className="font-semibold text-sm text-slate-100">
              {isValid ? "Valid JSON Document" : "Syntax Error Detected"}
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {isValid
                ? "The JSON syntax is fully compliant with RFC 8259 specifications. All quotes, keys, values, and bracket pairs are correctly structured."
                : validationError?.message || "Syntax error detected in the JSON document."}
            </p>
          </div>
        </div>

        {/* Error Details & Jump Button */}
        {!isValid && validationError && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-slate-300 font-medium">
              <span>Error Location</span>
              <span className="font-mono text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/40">
                Line {validationError.line}, Col {validationError.column}
              </span>
            </div>

            {/* Snippet preview */}
            {validationError.snippet && (
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
                <div className="text-slate-500 text-[10px] uppercase mb-1">
                  Code Snippet:
                </div>
                <code>{validationError.snippet}</code>
              </div>
            )}

            {/* Helpful Hint */}
            {validationHint && (
              <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-200 text-[11px] leading-relaxed">
                <strong className="block mb-0.5 text-amber-300">💡 Suggestion:</strong>
                {validationHint}
              </div>
            )}

            {/* Quick Actions */}
            <div className="flex flex-col space-y-2 pt-1">
              <button
                onClick={() =>
                  jumpToPosition(validationError.line, validationError.column)
                }
                className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors"
              >
                <span>Jump to Error Position</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={repairInput}
                className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-medium transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-400" />
                <span>Auto-Fix Common Errors</span>
              </button>
            </div>
          </div>
        )}

        {/* Document Quick Metrics */}
        {statistics && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <span className="font-medium text-slate-300 block">
              Document Metrics
            </span>
            <div className="grid grid-cols-2 gap-2 text-slate-400">
              <div className="bg-slate-900 p-2 rounded-lg">
                <span className="block text-[10px] uppercase text-slate-500">
                  Total Lines
                </span>
                <span className="font-mono text-sm text-slate-200">
                  {statistics.lineCount}
                </span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg">
                <span className="block text-[10px] uppercase text-slate-500">
                  Max Depth
                </span>
                <span className="font-mono text-sm text-slate-200">
                  {statistics.maxDepth} levels
                </span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg">
                <span className="block text-[10px] uppercase text-slate-500">
                  Objects
                </span>
                <span className="font-mono text-sm text-slate-200">
                  {statistics.objectsCount}
                </span>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg">
                <span className="block text-[10px] uppercase text-slate-500">
                  Arrays
                </span>
                <span className="font-mono text-sm text-slate-200">
                  {statistics.arraysCount}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
