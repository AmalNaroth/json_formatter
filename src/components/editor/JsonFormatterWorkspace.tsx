"use client";

import React from "react";
import { useEditorStore } from "@/store/editorStore";
import { JsonEditor } from "./JsonEditor";

export function JsonFormatterWorkspace() {
  const {
    inputJson,
    setInputJson,
    outputJson,
    setOutputJson,
    settings,
  } = useEditorStore();

  const layout = settings.layout;

  // Single Editor Mode - Input only
  if (layout === "single-input") {
    return (
      <div className="flex-1 flex flex-col h-full w-full min-h-0 bg-slate-950">
        <JsonEditor
          value={inputJson}
          onChange={setInputJson}
          title="JSON Editor"
        />
      </div>
    );
  }

  // Single Editor Mode - Output only
  if (layout === "single-output") {
    return (
      <div className="flex-1 flex flex-col h-full w-full min-h-0 bg-slate-950">
        <JsonEditor
          value={outputJson}
          onChange={setOutputJson}
          title="Formatted JSON"
        />
      </div>
    );
  }

  // Stacked Layout (Split Vertical)
  if (layout === "split-vertical") {
    return (
      <div className="flex-1 flex flex-col h-full w-full min-h-0 divide-y divide-slate-800 bg-slate-950">
        <div className="flex-1 min-h-[200px] flex flex-col">
          <JsonEditor
            value={inputJson}
            onChange={setInputJson}
            title="JSON Input"
          />
        </div>
        <div className="flex-1 min-h-[200px] flex flex-col">
          <JsonEditor
            value={outputJson}
            onChange={setOutputJson}
            title="Formatted Output"
          />
        </div>
      </div>
    );
  }

  // Split Horizontal (Side by side on desktop, stacked on mobile/tablet)
  return (
    <div className="flex-1 flex flex-col md:flex-row h-full w-full min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-950">
      <div className="flex-1 min-h-[300px] md:min-h-0 flex flex-col">
        <JsonEditor
          value={inputJson}
          onChange={setInputJson}
          title="Input JSON"
        />
      </div>
      <div className="flex-1 min-h-[300px] md:min-h-0 flex flex-col">
        <JsonEditor
          value={outputJson}
          onChange={setOutputJson}
          title="Formatted Output"
        />
      </div>
    </div>
  );
}

