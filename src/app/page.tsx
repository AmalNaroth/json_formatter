"use client";

import React, { useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";
import { Navbar } from "@/components/layout/Navbar";
import { StatusBar } from "@/components/layout/StatusBar";
import { SettingsModal } from "@/components/layout/SettingsModal";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { JsonFormatterWorkspace } from "@/components/editor/JsonFormatterWorkspace";
import { JsonValidatorView } from "@/components/editor/JsonValidatorView";
import { JsonTreeView } from "@/components/tree/JsonTreeView";
import { JsonConverterView } from "@/components/converters/JsonConverterView";
import { JsonStatisticsView } from "@/components/converters/JsonStatisticsView";
import { Toast } from "@/components/ui/Toast";

export default function Home() {
  const { activeTab, settings, saveDocument } = useEditorStore();

  // Keyboard shortcut for Cmd+S / Ctrl+S to save document locally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveDocument();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [saveDocument]);

  // Sync theme with document element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
  }, [settings.theme]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navigation */}
      <Navbar />

      {/* Editor Toolbar (shown when in formatter mode) */}
      {activeTab === "formatter" && <EditorToolbar />}

      {/* Main Workspace Dynamic View */}
      <main className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
        {activeTab === "formatter" && <JsonFormatterWorkspace />}
        {activeTab === "validator" && <JsonValidatorView />}
        {activeTab === "viewer" && <JsonTreeView />}
        {activeTab === "converters" && <JsonConverterView />}
        {activeTab === "statistics" && <JsonStatisticsView />}
      </main>

      {/* Status Bar */}
      <StatusBar />

      {/* Settings Modal */}
      <SettingsModal />

      {/* Notification Toast */}
      <Toast />
    </div>
  );
}
