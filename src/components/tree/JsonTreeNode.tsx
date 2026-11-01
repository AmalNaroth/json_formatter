"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { findPositionForPath } from "@/lib/json/jsonPath";
import {
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Code,
  ExternalLink,
} from "lucide-react";

interface JsonTreeNodeProps {
  keyName: string | number;
  value: any;
  path: (string | number)[];
  depth?: number;
  defaultExpanded?: boolean;
  searchQuery?: string;
}

export function JsonTreeNode({
  keyName,
  value,
  path,
  depth = 0,
  defaultExpanded = true,
  searchQuery = "",
}: JsonTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded && depth < 3);
  const [copiedValue, setCopiedValue] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);

  const { inputJson, jumpToPosition, showToast } = useEditorStore();

  const isObject = value !== null && typeof value === "object" && !Array.isArray(value);
  const isArray = Array.isArray(value);
  const isContainer = isObject || isArray;

  // Format path string for display
  const dotPath = path
    .map((p, idx) => (typeof p === "number" ? `[${p}]` : idx === 0 ? p : `.${p}`))
    .join("");

  // Determine type
  let typeName = "string";
  if (value === null) typeName = "null";
  else if (isArray) typeName = "array";
  else if (isObject) typeName = "object";
  else if (typeof value === "number") typeName = "number";
  else if (typeof value === "boolean") typeName = "boolean";

  // Check search match
  const matchesSearch =
    searchQuery &&
    (String(keyName).toLowerCase().includes(searchQuery.toLowerCase()) ||
      (!isContainer && String(value).toLowerCase().includes(searchQuery.toLowerCase())));

  // Copy value handler
  const handleCopyValue = (e: React.MouseEvent) => {
    e.stopPropagation();
    const str = isContainer ? JSON.stringify(value, null, 2) : String(value);
    navigator.clipboard.writeText(str);
    setCopiedValue(true);
    showToast(`Copied value for "${keyName}"`);
    setTimeout(() => setCopiedValue(false), 1500);
  };

  // Copy path handler
  const handleCopyPath = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(dotPath);
    setCopiedPath(true);
    showToast(`Copied path: ${dotPath}`);
    setTimeout(() => setCopiedPath(false), 1500);
  };

  // Jump to location in editor
  const handleNavigateToEditor = (e: React.MouseEvent) => {
    e.stopPropagation();
    const pos = findPositionForPath(inputJson, path);
    if (pos) {
      jumpToPosition(pos.line, pos.column);
      showToast(`Navigated to Line ${pos.line}`);
    }
  };

  // Type styling
  const typeBadgeColors: Record<string, string> = {
    string: "text-emerald-400 bg-emerald-950/40 border-emerald-800/40",
    number: "text-amber-400 bg-amber-950/40 border-amber-800/40",
    boolean: "text-rose-400 bg-rose-950/40 border-rose-800/40",
    null: "text-slate-400 bg-slate-800/50 border-slate-700/50",
    object: "text-sky-400 bg-sky-950/40 border-sky-800/40",
    array: "text-purple-400 bg-purple-950/40 border-purple-800/40",
  };

  return (
    <div className="font-mono text-xs select-none">
      <div
        onClick={() => isContainer && setIsExpanded(!isExpanded)}
        className={`group flex items-center space-x-1.5 py-1 px-2 rounded hover:bg-slate-800/60 transition-colors cursor-pointer ${
          matchesSearch ? "bg-amber-950/40 border border-amber-700/50" : ""
        }`}
        style={{ paddingLeft: `${Math.max(8, depth * 18)}px` }}
      >
        {/* Expand / Collapse Icon */}
        {isContainer ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-200"
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <span className="w-4 h-4 inline-block text-slate-600 text-center">•</span>
        )}

        {/* Key / Property Name */}
        <span
          className={`font-semibold ${
            typeof keyName === "number" ? "text-purple-300" : "text-sky-300"
          }`}
        >
          {typeof keyName === "number" ? `[${keyName}]` : `"${keyName}"`}:
        </span>

        {/* Value or Summary */}
        {isContainer ? (
          <span className="text-slate-400 text-[11px]">
            {isArray ? `Array(${value.length})` : `Object(${Object.keys(value).length})`}
          </span>
        ) : (
          <span
            className={`truncate max-w-xs sm:max-w-md ${
              typeName === "string"
                ? "text-emerald-300"
                : typeName === "number"
                ? "text-amber-300"
                : typeName === "boolean"
                ? "text-rose-300"
                : "text-slate-500 italic"
            }`}
          >
            {typeName === "string" ? `"${value}"` : String(value)}
          </span>
        )}

        {/* Data Type Badge */}
        <span
          className={`text-[9px] uppercase tracking-wider px-1.5 py-0.2 rounded border ${
            typeBadgeColors[typeName] || "text-slate-400 border-slate-700"
          }`}
        >
          {typeName}
        </span>

        {/* Actions (visible on hover) */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 pl-2 transition-opacity">
          <button
            onClick={handleCopyValue}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700"
            title="Copy Value"
          >
            {copiedValue ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
          <button
            onClick={handleCopyPath}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700"
            title="Copy JSON Path"
          >
            {copiedPath ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Code className="w-3 h-3" />
            )}
          </button>
          <button
            onClick={handleNavigateToEditor}
            className="p-1 rounded text-slate-400 hover:text-sky-400 hover:bg-slate-700"
            title="Navigate to Line in Editor"
          >
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Children elements */}
      {isContainer && isExpanded && (
        <div className="flex flex-col">
          {isArray
            ? value.map((item: any, index: number) => (
                <JsonTreeNode
                  key={index}
                  keyName={index}
                  value={item}
                  path={[...path, index]}
                  depth={depth + 1}
                  defaultExpanded={defaultExpanded}
                  searchQuery={searchQuery}
                />
              ))
            : Object.entries(value).map(([subKey, subVal]) => (
                <JsonTreeNode
                  key={subKey}
                  keyName={subKey}
                  value={subVal}
                  path={[...path, subKey]}
                  depth={depth + 1}
                  defaultExpanded={defaultExpanded}
                  searchQuery={searchQuery}
                />
              ))}
        </div>
      )}
    </div>
  );
}
