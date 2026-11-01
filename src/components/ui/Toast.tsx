"use client";

import React from "react";
import { useEditorStore } from "@/store/editorStore";
import { Check, X } from "lucide-react";

export function Toast() {
  const { toastMessage, clearToast } = useEditorStore();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-10 right-4 z-50 flex items-center space-x-2 bg-slate-900 border border-slate-700/80 text-slate-100 px-3.5 py-2 rounded-lg shadow-xl shadow-black/40 text-xs font-medium animate-in fade-in slide-in-from-bottom-2 duration-150">
      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
      <span>{toastMessage}</span>
      <button
        onClick={clearToast}
        className="ml-2 text-slate-400 hover:text-slate-200"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

