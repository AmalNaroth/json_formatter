"use client";

import React, { useState } from "react";
import { useEditorStore } from "@/store/editorStore";
import { MainViewTab, EditorLayoutMode } from "@/types/editor";
import { SAMPLE_JSON_DOCUMENTS } from "@/lib/json/samples";
import {
  Code2,
  CheckCircle2,
  AlertTriangle,
  ListTree,
  ArrowLeftRight,
  BarChart3,
  Sun,
  Moon,
  Settings,
  Columns,
  Rows,
  Square,
  FileCode,
  ChevronDown,
  Sparkles,
} from "lucide-react";

export function Navbar() {
  const {
    activeTab,
    setActiveTab,
    settings,
    setTheme,
    setLayout,
    setIsSettingsOpen,
    loadSampleById,
    isValid,
    validationError,
  } = useEditorStore();

  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);

  const navItems: { id: MainViewTab; label: string; icon: React.ReactNode }[] = [
    { id: "formatter", label: "Formatter", icon: <Code2 className="w-4 h-4" /> },
    {
      id: "validator",
      label: "Validator",
      icon: isValid ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      ) : (
        <AlertTriangle className="w-4 h-4 text-rose-400" />
      ),
    },
    { id: "viewer", label: "Tree Viewer", icon: <ListTree className="w-4 h-4" /> },
    { id: "converters", label: "Converters", icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: "statistics", label: "Statistics", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between select-none z-30 shrink-0">
      {/* Brand & Main Nav */}
      <div className="flex items-center space-x-3 sm:space-x-6 overflow-x-auto no-scrollbar">
        {/* Brand */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-mono font-bold text-base">
            {"{}"}
          </div>
          <div className="hidden md:flex flex-col">
            <span className="font-semibold text-sm tracking-tight text-slate-100 flex items-center gap-1.5">
              JSON Studio
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                PRO
              </span>
            </span>
            <span className="text-[10px] text-slate-400 -mt-0.5">
              Formatter & Bracket Inspector
            </span>
          </div>
        </div>

        {/* View Tabs */}
        <nav className="flex items-center bg-slate-950/70 p-1 rounded-lg border border-slate-800 shrink-0">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? "bg-slate-800 text-sky-400 shadow-sm shadow-slate-900 border border-slate-700/50"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
                {item.id === "validator" && !isValid && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-0.5" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right Tools & Options */}
      <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
        {/* Sample Dropdown */}
        <div className="relative">
          <button
            onClick={() => setSampleMenuOpen(!sampleMenuOpen)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Load Sample JSON"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Samples</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {sampleMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setSampleMenuOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-800 rounded-lg shadow-xl shadow-black/50 z-50 py-1 divide-y divide-slate-800 text-xs">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Preset JSON Samples
                </div>
                {SAMPLE_JSON_DOCUMENTS.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => {
                      loadSampleById(sample.id);
                      setSampleMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 transition-colors flex flex-col"
                  >
                    <span className="font-medium text-slate-200">{sample.name}</span>
                    <span className="text-[11px] text-slate-400 line-clamp-1">
                      {sample.description}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Layout Switcher (when in formatter mode) */}
        {activeTab === "formatter" && (
          <div className="relative hidden md:block">
            <button
              onClick={() => setLayoutMenuOpen(!layoutMenuOpen)}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Change Editor Layout"
            >
              {settings.layout === "split-horizontal" ? (
                <Columns className="w-3.5 h-3.5 text-sky-400" />
              ) : settings.layout === "split-vertical" ? (
                <Rows className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <Square className="w-3.5 h-3.5 text-sky-400" />
              )}
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {layoutMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setLayoutMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-48 bg-slate-900 border border-slate-800 rounded-lg shadow-xl shadow-black/50 z-50 py-1 text-xs">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Editor Layout
                  </div>
                  <button
                    onClick={() => {
                      setLayout("split-horizontal");
                      setLayoutMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center space-x-2 ${
                      settings.layout === "split-horizontal"
                        ? "text-sky-400 font-medium"
                        : "text-slate-300"
                    }`}
                  >
                    <Columns className="w-3.5 h-3.5" />
                    <span>Side-by-Side (Split H)</span>
                  </button>
                  <button
                    onClick={() => {
                      setLayout("split-vertical");
                      setLayoutMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center space-x-2 ${
                      settings.layout === "split-vertical"
                        ? "text-sky-400 font-medium"
                        : "text-slate-300"
                    }`}
                  >
                    <Rows className="w-3.5 h-3.5" />
                    <span>Stacked (Split V)</span>
                  </button>
                  <button
                    onClick={() => {
                      setLayout("single-input");
                      setLayoutMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-slate-800 flex items-center space-x-2 ${
                      settings.layout === "single-input"
                        ? "text-sky-400 font-medium"
                        : "text-slate-300"
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Single Editor (Input)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(settings.theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title={`Switch to ${settings.theme === "dark" ? "Light" : "Dark"} theme`}
          aria-label="Toggle theme"
        >
          {settings.theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-sky-400" />
          )}
        </button>

        {/* Settings Button */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Editor & Bracket Color Settings"
          aria-label="Open settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* GitHub link */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors hidden sm:block"
          title="GitHub Repository"
          aria-label="GitHub link"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        </a>
      </div>
    </header>
  );
}
