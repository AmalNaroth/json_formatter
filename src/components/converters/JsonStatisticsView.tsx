"use client";

import React from "react";
import { useEditorStore } from "@/store/editorStore";
import { formatBytes } from "@/lib/utils";
import {
  Boxes,
  ListOrdered,
  KeyRound,
  Hash,
  Layers,
  FileText,
  AlignLeft,
  Percent,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export function JsonStatisticsView() {
  const { statistics, isValid, validationError, jumpToPosition } = useEditorStore();

  if (!isValid || !statistics) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-[#0a0e17] text-slate-200">
        <div className="w-12 h-12 rounded-full bg-amber-950/50 border border-amber-800/60 flex items-center justify-center text-amber-400 mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold">Unable to Compute Statistics</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-1 mb-4">
          {validationError?.message ||
            "Please ensure the JSON document is valid to generate comprehensive structural statistics."}
        </p>
        {validationError && (
          <button
            onClick={() => jumpToPosition(validationError.line, validationError.column)}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium transition-colors"
          >
            Jump to Error (Line {validationError.line})
          </button>
        )}
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Objects",
      value: statistics.objectsCount.toLocaleString(),
      desc: "Distinct { } JSON object structures",
      icon: <Boxes className="w-5 h-5 text-sky-400" />,
      color: "border-sky-800/40 bg-sky-950/20",
    },
    {
      title: "Total Arrays",
      value: statistics.arraysCount.toLocaleString(),
      desc: "Distinct [ ] list structures",
      icon: <ListOrdered className="w-5 h-5 text-purple-400" />,
      color: "border-purple-800/40 bg-purple-950/20",
    },
    {
      title: "Total Keys",
      value: statistics.keysCount.toLocaleString(),
      desc: "Object property name identifiers",
      icon: <KeyRound className="w-5 h-5 text-emerald-400" />,
      color: "border-emerald-800/40 bg-emerald-950/20",
    },
    {
      title: "Total Values",
      value: statistics.valuesCount.toLocaleString(),
      desc: "Primitive values (strings, numbers, bools)",
      icon: <Hash className="w-5 h-5 text-amber-400" />,
      color: "border-amber-800/40 bg-amber-950/20",
    },
    {
      title: "Maximum Nesting Depth",
      value: `${statistics.maxDepth} Levels`,
      desc: "Deepest hierarchy level reached",
      icon: <Layers className="w-5 h-5 text-rose-400" />,
      color: "border-rose-800/40 bg-rose-950/20",
    },
    {
      title: "Total Lines",
      value: statistics.lineCount.toLocaleString(),
      desc: "Lines in current formatted view",
      icon: <AlignLeft className="w-5 h-5 text-indigo-400" />,
      color: "border-indigo-800/40 bg-indigo-950/20",
    },
    {
      title: "Total Characters",
      value: statistics.characterCount.toLocaleString(),
      desc: "UTF-8 code units count",
      icon: <FileText className="w-5 h-5 text-cyan-400" />,
      color: "border-cyan-800/40 bg-cyan-950/20",
    },
    {
      title: "Minification Savings",
      value: `${statistics.compressionRatio}%`,
      desc: `Saves ${formatBytes(statistics.byteSize - statistics.minifiedByteSize)} by removing whitespace`,
      icon: <Percent className="w-5 h-5 text-teal-400" />,
      color: "border-teal-800/40 bg-teal-950/20",
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 sm:p-6 bg-[#0a0e17] text-slate-200">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Title Banner */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              JSON Document Analysis & Statistics
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Structural breakdown, depth metrics, and memory footprint calculated client-side.
            </p>
          </div>
          <div className="flex items-center space-x-2 text-xs font-mono bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
            <HardDrive className="w-3.5 h-3.5 text-sky-400" />
            <span>Formatted: {formatBytes(statistics.byteSize)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-emerald-400">
              Minified: {formatBytes(statistics.minifiedByteSize)}
            </span>
          </div>
        </div>

        {/* 8 Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border ${card.color} space-y-2 transition-all hover:scale-[1.01]`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {card.title}
                </span>
                {card.icon}
              </div>
              <div className="text-2xl font-mono font-bold text-slate-100">
                {card.value}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Memory Footprint & Storage Breakdown */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4 text-xs">
          <h4 className="font-semibold text-slate-200 text-sm">
            Payload Optimization Comparison
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Formatted Document Size</span>
              <span className="font-mono text-slate-200">
                {formatBytes(statistics.byteSize)} (100%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full"
                style={{ width: "100%" }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Minified Single-Line Size</span>
              <span className="font-mono text-emerald-400">
                {formatBytes(statistics.minifiedByteSize)} (
                {100 - statistics.compressionRatio}%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{
                  width: `${Math.max(5, 100 - statistics.compressionRatio)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

