"use client";

import React, { useState, useMemo } from "react";
import { useEditorStore } from "@/store/editorStore";
import { JsonTreeNode } from "./JsonTreeNode";
import {
  Search,
  X,
  Maximize2,
  Minimize2,
  AlertCircle,
  ListTree,
} from "lucide-react";

export function JsonTreeView() {
  const { inputJson, isValid, validationError, jumpToPosition } = useEditorStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [expandAllKey, setExpandAllKey] = useState(0);
  const [isAllExpanded, setIsAllExpanded] = useState(true);

  // Parse JSON data safely
  const parsedData = useMemo(() => {
    if (!inputJson.trim() || !isValid) return null;
    try {
      return JSON.parse(inputJson);
    } catch {
      return null;
    }
  }, [inputJson, isValid]);

  const handleToggleExpandAll = () => {
    setIsAllExpanded(!isAllExpanded);
    setExpandAllKey((prev) => prev + 1);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-200 overflow-hidden min-h-0">
      {/* Tree View Controls */}
      <div className="h-10 px-3 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-xs select-none shrink-0 gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search keys or values..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-md pl-8 pr-7 py-1 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleToggleExpandAll}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title={isAllExpanded ? "Collapse All Nodes" : "Expand All Nodes"}
          >
            {isAllExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Collapse All</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Expand All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tree Content Area */}
      <div className="flex-1 overflow-auto p-3 min-h-0">
        {!isValid || parsedData === null ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-950/50 border border-rose-800/60 flex items-center justify-center text-rose-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="font-medium text-slate-200">
                Invalid JSON Syntax
              </p>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                {validationError?.message ||
                  "The JSON document contains syntax errors. Resolve them in the editor to inspect the tree."}
              </p>
            </div>
            {validationError && (
              <button
                onClick={() => jumpToPosition(validationError.line, validationError.column)}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium transition-colors"
              >
                Jump to Line {validationError.line}, Col {validationError.column}
              </button>
            )}
          </div>
        ) : (
          <div key={expandAllKey} className="space-y-1">
            <JsonTreeNode
              keyName="root"
              value={parsedData}
              path={[]}
              depth={0}
              defaultExpanded={isAllExpanded}
              searchQuery={searchQuery}
            />
          </div>
        )}
      </div>
    </div>
  );
}

