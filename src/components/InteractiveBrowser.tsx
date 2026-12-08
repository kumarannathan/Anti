"use client";

import { useState, useEffect } from "react";
import { cn } from "../lib/utils";
import { Home, Lock, ChevronRight, Search } from "lucide-react";
import { VideoPlayer } from "./ui/video-player";

export type TabKey = "components" | "customer" | "video" | "github" | "wiki" | "split";

export interface TabDef {
  id: TabKey;
  icon: "home" | "lock";
  rootStyle: "icon-only" | "icon-and-label";
  rootLabel: string;
  segments: string[];
  space: "personal" | "work";
  sidebarLabel: string;
  sidebarIcon: string;
}

export const TAB_DEFS: Record<TabKey, TabDef> = {
  components: {
    id: "components",
    icon: "home",
    rootStyle: "icon-only",
    rootLabel: "Components",
    segments: ["Components", "Breadcrumb"],
    space: "personal",
    sidebarLabel: "Components / Breadcrumb",
    sidebarIcon: "🧩",
  },
  customer: {
    id: "customer",
    icon: "lock",
    rootStyle: "icon-and-label",
    rootLabel: "customer.beste.co",
    segments: ["projects", "anti-suite"],
    space: "work",
    sidebarLabel: "customer.beste.co",
    sidebarIcon: "🏢",
  },
  video: {
    id: "video",
    icon: "home",
    rootStyle: "icon-only",
    rootLabel: "Components",
    segments: ["Components", "VideoPlayer"],
    space: "personal",
    sidebarLabel: "VideoPlayer Demo",
    sidebarIcon: "🎬",
  },
  github: {
    id: "github",
    icon: "lock",
    rootStyle: "icon-and-label",
    rootLabel: "github.com",
    segments: ["antibrowser", "anti"],
    space: "personal",
    sidebarLabel: "anti / repository",
    sidebarIcon: "⚡",
  },
  wiki: {
    id: "wiki",
    icon: "lock",
    rootStyle: "icon-and-label",
    rootLabel: "en.wikipedia.org",
    segments: ["wiki", "Web browser"],
    space: "personal",
    sidebarLabel: "Web browser",
    sidebarIcon: "📖",
  },
  split: {
    id: "split",
    icon: "lock",
    rootStyle: "icon-and-label",
    rootLabel: "split: wikipedia.org · developer.mozilla.org",
    segments: [],
    space: "personal",
    sidebarLabel: "Split: Docs & Reference",
    sidebarIcon: "📑",
  },
};

interface InteractiveBrowserProps {
  className?: string;
  isExpanded?: boolean;
}

export function InteractiveBrowser({ className }: InteractiveBrowserProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSpace, setActiveSpace] = useState<"personal" | "work">("personal");
  const [activeTab, setActiveTab] = useState<TabKey>("components");
  const [activeLevel, setActiveLevel] = useState<number>(2);
  const [navHistory, setNavHistory] = useState<Array<{ tab: TabKey; level: number }>>([
    { tab: "components", level: 2 },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [commandOpen, setCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(true);
  const [adblockShield, setAdblockShield] = useState(true);
  const [blockedCount, setBlockedCount] = useState(14);
  const [folderOpen, setFolderOpen] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
  }

  function navigate(tab: TabKey, level: number = 2) {
    const current = navHistory[historyIndex];
    if (current && current.tab === tab && current.level === level) {
      return;
    }
    const newHistory = navHistory.slice(0, historyIndex + 1);
    newHistory.push({ tab, level });
    setNavHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setActiveTab(tab);
    setActiveLevel(level);

    // Sync active space if the tab belongs to another space
    const targetSpace = TAB_DEFS[tab].space;
    if (targetSpace !== activeSpace) {
      setActiveSpace(targetSpace);
    }
  }

  function goBack() {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      const item = navHistory[nextIdx];
      setHistoryIndex(nextIdx);
      setActiveTab(item.tab);
      setActiveLevel(item.level);
      const targetSpace = TAB_DEFS[item.tab].space;
      if (targetSpace !== activeSpace) setActiveSpace(targetSpace);
      showToast(`‹ ${TAB_DEFS[item.tab].sidebarLabel}`);
    }
  }

  function goForward() {
    if (historyIndex < navHistory.length - 1) {
      const nextIdx = historyIndex + 1;
      const item = navHistory[nextIdx];
      setHistoryIndex(nextIdx);
      setActiveTab(item.tab);
      setActiveLevel(item.level);
      const targetSpace = TAB_DEFS[item.tab].space;
      if (targetSpace !== activeSpace) setActiveSpace(targetSpace);
      showToast(`› ${TAB_DEFS[item.tab].sidebarLabel}`);
    }
  }

  // Keyboard shortcuts (Cmd+S toggles sidebar, Cmd+T / Cmd+L opens command bar, Esc closes)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        setSidebarOpen((prev) => {
          const next = !prev;
          showToast(next ? "Sidebar opened (⌘S)" : "Sidebar collapsed (⌘S)");
          return next;
        });
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === "t" || e.key === "T" || e.key === "l" || e.key === "L")) {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === "Escape" && commandOpen) {
        setCommandOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [commandOpen]);

  const isDarkSpace = activeSpace === "personal";
  const currentDef = TAB_DEFS[activeTab];

  return (
    <div
      className={cn(
        "relative flex flex-col w-full h-[600px] md:h-[660px] rounded-2xl overflow-hidden shadow-2xl border select-none transition-colors duration-500",
        isDarkSpace
          ? "bg-[#18181b] text-neutral-100 border-white/10"
          : "bg-[#faf8f5] text-neutral-900 border-black/10",
        className
      )}
    >
      {/* Window Title & Top Navigation Bar */}
      <div
        className={cn(
          "flex items-center justify-between px-3.5 py-2 border-b backdrop-blur-md transition-colors duration-400 z-10 shrink-0",
          isDarkSpace
            ? "bg-[#1f1f23]/90 text-neutral-200 border-white/[0.08]"
            : "bg-[#f4efe8]/90 text-neutral-800 border-black/[0.08]"
        )}
      >
        {/* Left: Traffic Lights & Nav Buttons */}
        <div className="flex items-center gap-3">
          {/* macOS window traffic light buttons */}
          <div className="flex items-center gap-1.5 pr-1">
            <span className="w-3 h-3 rounded-full bg-[#ff5f57] border border-[#e0443e]/40 shadow-xs inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#febc2e] border border-[#d89e24]/40 shadow-xs inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#28c840] border border-[#1aab29]/40 shadow-xs inline-block" />
          </div>

          {/* Toggle Sidebar Button */}
          <button
            onClick={() => {
              setSidebarOpen(!sidebarOpen);
              showToast(!sidebarOpen ? "Sidebar opened (⌘S)" : "Sidebar collapsed (⌘S)");
            }}
            title="Toggle Sidebar (⌘S)"
            className={cn(
              "px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all border",
              sidebarOpen
                ? isDarkSpace
                  ? "bg-white/10 border-white/15 text-neutral-100 shadow-xs"
                  : "bg-black/5 border-black/10 text-neutral-900 shadow-xs"
                : isDarkSpace
                ? "bg-transparent border-transparent hover:bg-white/5 opacity-70 text-neutral-300"
                : "bg-transparent border-transparent hover:bg-black/5 opacity-70 text-neutral-700"
            )}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
            <span className="hidden sm:inline text-[11px] font-mono opacity-60">⌘S</span>
          </button>

          {/* Nav arrows (Back & Forward with history stack) */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              onClick={goBack}
              disabled={historyIndex === 0}
              title="Go Back"
              className={cn(
                "p-1 rounded text-xs transition-colors",
                historyIndex === 0
                  ? "opacity-30 cursor-not-allowed text-neutral-400"
                  : isDarkSpace
                  ? "hover:bg-white/10 text-neutral-200"
                  : "hover:bg-black/5 text-neutral-700"
              )}
            >
              ‹
            </button>
            <button
              onClick={goForward}
              disabled={historyIndex >= navHistory.length - 1}
              title="Go Forward"
              className={cn(
                "p-1 rounded text-xs transition-colors",
                historyIndex >= navHistory.length - 1
                  ? "opacity-30 cursor-not-allowed text-neutral-400"
                  : isDarkSpace
                  ? "hover:bg-white/10 text-neutral-200"
                  : "hover:bg-black/5 text-neutral-700"
              )}
            >
              ›
            </button>
          </div>
        </div>

        {/* Center: ELI5 Breadcrumb Navigation Bar matching Screenshot 1 & Screenshot 2 */}
        <div
          className={cn(
            "flex items-center justify-between min-w-[220px] max-w-[480px] flex-1 h-7.5 px-3 rounded-lg border text-xs transition-all shadow-xs mx-2 group overflow-hidden",
            isDarkSpace
              ? "bg-[#18181b] border-white/10 text-neutral-300"
              : "bg-white border-black/10 text-neutral-700"
          )}
        >
          {/* Left: Interactive Breadcrumb trail */}
          <div className="flex items-center gap-1.5 overflow-hidden text-xs truncate mr-2">
            {currentDef.icon === "home" ? (
              <button
                onClick={() => {
                  navigate(activeTab, 0);
                  showToast(`Navigated to ${currentDef.rootLabel} (Root Level 0)`);
                }}
                title="Go to Root (Level 0)"
                className={cn(
                  "flex items-center gap-1 transition-colors shrink-0",
                  isDarkSpace
                    ? "text-neutral-400 hover:text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                <Home className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                {currentDef.rootStyle === "icon-only" && activeLevel === 0 && (
                  <span className={cn("font-medium", isDarkSpace ? "text-white" : "text-neutral-900")}>
                    {currentDef.rootLabel}
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={() => {
                  navigate(activeTab, 0);
                  showToast(`Navigated to ${currentDef.rootLabel} (Root Level 0)`);
                }}
                title={`Origin: ${currentDef.rootLabel} (Level 0)`}
                className={cn(
                  "flex items-center gap-1.5 transition-colors shrink-0 truncate",
                  isDarkSpace
                    ? "text-neutral-400 hover:text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                <Lock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span
                  className={cn(
                    "truncate",
                    activeLevel === 0
                      ? isDarkSpace
                        ? "text-white font-medium"
                        : "text-neutral-900 font-semibold"
                      : isDarkSpace
                      ? "text-neutral-400 hover:text-white"
                      : "text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  {currentDef.rootLabel}
                </span>
              </button>
            )}

            {/* Section Level 1 */}
            {activeLevel >= 1 && currentDef.segments[0] && (
              <>
                <ChevronRight className="w-3 h-3 text-neutral-500 shrink-0" />
                <button
                  onClick={() => {
                    navigate(activeTab, 1);
                    showToast(`Navigated to ${currentDef.segments[0]} (Level 1)`);
                  }}
                  className={cn(
                    "transition-colors truncate",
                    activeLevel === 1
                      ? isDarkSpace
                        ? "text-white font-medium"
                        : "text-neutral-900 font-semibold"
                      : isDarkSpace
                      ? "text-neutral-400 hover:text-white"
                      : "text-neutral-500 hover:text-neutral-900"
                  )}
                >
                  {currentDef.segments[0]}
                </button>
              </>
            )}

            {/* Page Level 2 */}
            {activeLevel >= 2 && currentDef.segments[1] && (
              <>
                <ChevronRight className="w-3 h-3 text-neutral-500 shrink-0" />
                <button
                  onClick={() => {
                    navigate(activeTab, 2);
                    showToast(`Page: ${currentDef.segments[1]} (Level 2)`);
                  }}
                  className={cn(
                    "transition-colors font-medium truncate",
                    isDarkSpace ? "text-white" : "text-neutral-900"
                  )}
                >
                  {currentDef.segments[1]}
                </button>
              </>
            )}
          </div>

          {/* Right: Quick Search / Command Bar Trigger */}
          <button
            onClick={() => setCommandOpen(true)}
            title="Open Command Palette (⌘T)"
            className={cn(
              "flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono transition-all shrink-0 ml-auto",
              isDarkSpace
                ? "bg-white/10 text-neutral-300 hover:bg-white/15 hover:text-white"
                : "bg-black/5 text-neutral-600 hover:bg-black/10 hover:text-neutral-900"
            )}
          >
            <Search className="w-2.5 h-2.5 opacity-60" />
            <span>⌘T</span>
          </button>
        </div>

        {/* Right: Audio Pill, Split Toggle & Adblock Shield */}
        <div className="flex items-center gap-2">
          {/* Split View Toggle */}
          <button
            onClick={() => {
              if (activeTab === "split") {
                navigate("components", 2);
                showToast("Single view");
              } else {
                navigate("split", 2);
                showToast("Split view (2 panes)");
              }
            }}
            title="Toggle Split View"
            className={cn(
              "px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-all border",
              activeTab === "split"
                ? "bg-[#6a5cff] text-white border-[#6a5cff] shadow-xs"
                : isDarkSpace
                ? "bg-transparent border-transparent hover:bg-white/5 opacity-70 text-neutral-300"
                : "bg-transparent border-transparent hover:bg-black/5 opacity-70 text-neutral-700"
            )}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="12" y1="3" x2="12" y2="21" />
            </svg>
            <span className="hidden md:inline text-[11px]">Split</span>
          </button>

          {/* Sound / Media pill */}
          <button
            onClick={() => {
              setAudioPlaying(!audioPlaying);
              showToast(audioPlaying ? "Audio paused" : "Audio playing");
            }}
            className={cn(
              "flex items-center gap-1.5 h-6 px-2 rounded-full border text-[11px] font-medium transition-all",
              audioPlaying
                ? isDarkSpace
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                : isDarkSpace
                ? "bg-white/5 border-transparent opacity-60 text-neutral-400"
                : "bg-black/5 border-transparent opacity-60 text-neutral-600"
            )}
            title="Audio control: Lo-Fi Radio"
          >
            <div className="flex items-center gap-0.5 h-2.5">
              <span className={cn("w-0.5 bg-current rounded-full transition-all duration-200", audioPlaying ? "h-3 animate-pulse" : "h-1")} />
              <span className={cn("w-0.5 bg-current rounded-full transition-all duration-300", audioPlaying ? "h-2 animate-bounce" : "h-1")} />
              <span className={cn("w-0.5 bg-current rounded-full transition-all duration-200", audioPlaying ? "h-3.5 animate-pulse" : "h-1")} />
            </div>
            <span className="hidden sm:inline text-[10px]">Lo-Fi</span>
          </button>

          {/* Adblock Shield */}
          <button
            onClick={() => {
              setAdblockShield(!adblockShield);
              if (adblockShield) {
                showToast("Ad blocker disabled for this site");
              } else {
                setBlockedCount((c) => c + 3);
                showToast("Ad blocker enabled (17 blocked)");
              }
            }}
            className={cn(
              "p-1 rounded-md text-xs transition-all",
              adblockShield
                ? isDarkSpace
                  ? "text-purple-400 bg-purple-500/15"
                  : "text-purple-700 bg-purple-500/10"
                : isDarkSpace
                ? "opacity-40 hover:opacity-100 text-neutral-400"
                : "opacity-40 hover:opacity-100 text-neutral-600"
            )}
            title={adblockShield ? `Ad blocking: ON (${blockedCount} blocked)` : "Ad blocking: OFF"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Body: Sidebar + Web Content */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside
          className={cn(
            "flex flex-col border-r transition-all duration-300 ease-in-out shrink-0 z-0",
            sidebarOpen ? "w-52 sm:w-60" : "w-0 border-r-0 overflow-hidden opacity-0 pointer-events-none",
            isDarkSpace
              ? "bg-[#18181d] border-white/[0.08] text-neutral-300"
              : "bg-[#eee8df] border-black/[0.08] text-neutral-800"
          )}
        >
          {/* Favorites Tiles Grid */}
          <div
            className={cn(
              "p-3 border-b",
              isDarkSpace ? "border-white/[0.06]" : "border-black/[0.06]"
            )}
          >
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "components" as const, label: "UI", icon: "🧩" },
                { id: "video" as const, label: "Video", icon: "🎬" },
                { id: "wiki" as const, label: "Wiki", icon: "📖" },
                { id: "github" as const, label: "GitHub", icon: "🐙" },
              ].map((fav) => (
                <button
                  key={fav.id}
                  onClick={() => {
                    navigate(fav.id, 2);
                    showToast(`Opened ${fav.label}`);
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center h-12 rounded-lg transition-all border",
                    activeTab === fav.id
                      ? isDarkSpace
                        ? "bg-white/10 border-white/20 shadow-xs text-white"
                        : "bg-black/10 border-black/15 shadow-xs text-neutral-900"
                      : isDarkSpace
                      ? "bg-white/5 border-transparent hover:bg-white/10 text-neutral-300"
                      : "bg-black/5 border-transparent hover:bg-black/10 text-neutral-700"
                  )}
                  title={fav.label}
                >
                  <span className="text-sm">{fav.icon}</span>
                  <span className="text-[9px] truncate max-w-full font-medium mt-0.5 opacity-80">{fav.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Tabs List: Pinned & Today */}
          <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4 text-xs">
            {/* Pinned Section */}
            <div>
              <div
                onClick={() => setFolderOpen(!folderOpen)}
                className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold opacity-50 cursor-pointer hover:opacity-80"
              >
                <span>PINNED</span>
                <span>{folderOpen ? "▾" : "▸"}</span>
              </div>
              {folderOpen && (
                <div className="mt-1 space-y-0.5 pl-1">
                  {[
                    { id: "components" as const, title: "Components / Breadcrumb", icon: "🧩", level: 2 },
                    { id: "customer" as const, title: "customer.beste.co", icon: "🏢", level: 0 },
                    { id: "video" as const, title: "VideoPlayer Demo", icon: "🎬", level: 2 },
                    { id: "wiki" as const, title: "Web browser", icon: "📖", level: 2 },
                    { id: "github" as const, title: "anti / repository", icon: "⚡", level: 2 },
                  ].map((tabItem) => (
                    <div
                      key={tabItem.id}
                      onClick={() => {
                        navigate(tabItem.id, tabItem.level);
                        showToast(`Active: ${tabItem.title}`);
                      }}
                      className={cn(
                        "flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all",
                        activeTab === tabItem.id
                          ? "bg-[#6a5cff] text-white font-medium shadow-xs"
                          : isDarkSpace
                          ? "hover:bg-white/5 text-neutral-300"
                          : "hover:bg-black/5 text-neutral-700"
                      )}
                    >
                      <span className="text-xs">{tabItem.icon}</span>
                      <span className="truncate">{tabItem.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Today List */}
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold opacity-50">Today</div>
              <div className="mt-1 space-y-0.5 pl-1">
                <div
                  onClick={() => {
                    navigate("split", 2);
                    showToast("Split: Wikipedia & MDN Docs");
                  }}
                  className={cn(
                    "flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all",
                    activeTab === "split"
                      ? "bg-[#6a5cff] text-white font-medium shadow-xs"
                      : isDarkSpace
                      ? "hover:bg-white/5 text-neutral-300"
                      : "hover:bg-black/5 text-neutral-700"
                  )}
                >
                  <span className="text-xs">📑</span>
                  <span className="truncate">Split: Docs & Reference</span>
                </div>
                <div
                  onClick={() => showToast("Switched to DeepMind research")}
                  className={cn(
                    "flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer opacity-70 hover:opacity-100 transition-colors",
                    isDarkSpace ? "hover:bg-white/5 text-neutral-300" : "hover:bg-black/5 text-neutral-700"
                  )}
                >
                  <span className="text-xs">🧠</span>
                  <span className="truncate">Google DeepMind — Gemini</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer: Spaces Switcher (Personal vs Work) */}
          <div
            className={cn(
              "p-2.5 border-t flex items-center justify-between text-xs",
              isDarkSpace
                ? "bg-[#141418] border-white/[0.08]"
                : "bg-[#e5ded4] border-black/[0.08]"
            )}
          >
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setActiveSpace("personal");
                  if (activeTab === "customer") {
                    navigate("components", 2);
                  }
                  showToast("Switched to Personal space (Dark theme)");
                }}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                  activeSpace === "personal"
                    ? "bg-[#272730] text-white shadow-xs border border-white/10"
                    : isDarkSpace
                    ? "opacity-60 hover:opacity-100 text-neutral-300"
                    : "opacity-60 hover:opacity-100 text-neutral-700"
                )}
              >
                <span className="w-2 h-2 rounded-full bg-[#6a5cff]" />
                Personal
              </button>
              <button
                onClick={() => {
                  setActiveSpace("work");
                  navigate("customer", 0);
                  showToast("Switched to Work space (Warm sand theme)");
                }}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                  activeSpace === "work"
                    ? "bg-white text-neutral-900 shadow-xs border border-black/10"
                    : isDarkSpace
                    ? "opacity-60 hover:opacity-100 text-neutral-300"
                    : "opacity-60 hover:opacity-100 text-neutral-700"
                )}
              >
                <span className="w-2 h-2 rounded-full bg-[#d97706]" />
                Work
              </button>
            </div>
            <button
              onClick={() => showToast("New Space dialog (⌘⌥N)")}
              title="Add space"
              className={cn(
                "w-6 h-6 rounded-md flex items-center justify-center font-bold opacity-60 hover:opacity-100 transition-colors",
                isDarkSpace ? "hover:bg-white/10 text-neutral-300" : "hover:bg-black/10 text-neutral-700"
              )}
            >
              +
            </button>
          </div>
        </aside>

        {/* Browser Content Area */}
        <main
          className={cn(
            "flex-1 flex overflow-hidden transition-colors duration-300",
            isDarkSpace ? "bg-[#121215] text-neutral-100" : "bg-white text-neutral-900"
          )}
        >
          {/* View 1: Components Tab (Breadcrumb Showcase & Component Library) */}
          {activeTab === "components" ? (
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              {activeLevel === 2 ? (
                /* Level 2: Breadcrumb Component Showcase (Matches Screenshot 1) */
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#6a5cff]/15 text-[#6a5cff] font-semibold">
                      Screenshot 1 Reference · Component
                    </span>
                    <span className="text-xs opacity-50 font-mono">Level 2 (Leaf)</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold mb-2">Breadcrumb Component</h1>
                  <p className={cn("text-xs sm:text-sm leading-relaxed mb-6", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                    Anti replaces noisy raw URLs with an ELI5 hierarchical breadcrumb bar. Clicking any segment steps between root, section, and page leaf views with full history integration.
                  </p>

                  {/* Interactive Breadcrumb Tester Card */}
                  <div
                    className={cn(
                      "p-5 rounded-xl border mb-6 transition-all",
                      isDarkSpace
                        ? "bg-[#19191e] border-white/10"
                        : "bg-[#f9f8f6] border-black/10 shadow-xs"
                    )}
                  >
                    <div className="text-xs font-semibold mb-3 opacity-60">
                      Live Hierarchy Navigation
                    </div>

                    {/* Miniature live breadcrumb display */}
                    <div
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium mb-4",
                        isDarkSpace ? "bg-[#121215] border-white/10" : "bg-white border-black/10"
                      )}
                    >
                      <Home className="w-3.5 h-3.5 text-neutral-400" />
                      <span className="text-neutral-500">&gt;</span>
                      <button
                        onClick={() => navigate("components", 1)}
                        className="hover:underline text-neutral-400"
                      >
                        Components
                      </button>
                      <span className="text-neutral-500">&gt;</span>
                      <button
                        onClick={() => navigate("components", 2)}
                        className="hover:underline font-bold text-emerald-400"
                      >
                        Breadcrumb
                      </button>
                    </div>

                    {/* Level switch buttons */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      <button
                        onClick={() => navigate("components", 0)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg border font-medium transition-all",
                          isDarkSpace
                            ? "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                            : "bg-black/5 border-black/10 hover:bg-black/10 text-neutral-800"
                        )}
                      >
                        Switch to Level 0 (Root)
                      </button>
                      <button
                        onClick={() => navigate("components", 1)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg border font-medium transition-all",
                          isDarkSpace
                            ? "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                            : "bg-black/5 border-black/10 hover:bg-black/10 text-neutral-800"
                        )}
                      >
                        Switch to Level 1 (Section)
                      </button>
                      <button
                        onClick={() => navigate("video", 2)}
                        className="px-3 py-1.5 rounded-lg border font-medium bg-[#6a5cff] border-[#6a5cff] text-white hover:bg-[#5b4df2] transition-all"
                      >
                        Test VideoPlayer Tab →
                      </button>
                    </div>
                  </div>

                  {/* Architecture Specification */}
                  <div
                    className={cn(
                      "p-4 rounded-xl border text-xs space-y-2",
                      isDarkSpace
                        ? "bg-[#18181d] border-white/10 text-neutral-300"
                        : "bg-[#f5f4f0] border-black/10 text-neutral-700"
                    )}
                  >
                    <div className="font-semibold text-sm">Design System Implementation:</div>
                    <ul className="space-y-1.5 list-disc list-inside opacity-90">
                      <li><b>Root Capsule:</b> Left icon indicates origin (<code className="font-mono text-[11px]">[ 🏠 ]</code> system, <code className="font-mono text-[11px]">[ 🔒 ]</code> verified HTTPS).</li>
                      <li><b>Lucide ChevronRight:</b> Delimits nested hierarchy levels.</li>
                      <li><b>History Stack:</b> Navigating levels pushes to history for seamless back (<code className="font-mono text-[11px]">‹</code>) and forward (<code className="font-mono text-[11px]">›</code>).</li>
                      <li><b>Command Trigger:</b> Right edge maintains quick-access search &amp; <code className="font-mono text-[11px]">⌘T</code> palette trigger.</li>
                    </ul>
                  </div>
                </div>
              ) : activeLevel === 1 ? (
                /* Level 1: Components Section */
                <div className="max-w-2xl">
                  <div className="text-xs text-[#6a5cff] font-mono mb-1">
                    Design System / Section Level 1
                  </div>
                  <h1 className="text-2xl font-bold mb-3">UI Components Catalog</h1>
                  <p className={cn("text-xs sm:text-sm mb-5", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                    Components that compose Anti's native Mac window chrome and browser surface.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => navigate("components", 2)}
                      className={cn(
                        "p-4 rounded-xl border cursor-pointer transition-all",
                        isDarkSpace
                          ? "bg-white/5 border-white/10 hover:border-white/20"
                          : "bg-black/5 border-black/10 hover:border-black/20"
                      )}
                    >
                      <div className="font-semibold text-sm mb-1">🧩 Breadcrumb Bar</div>
                      <p className="text-xs opacity-70">ELI5 segmented top address bar matching Screenshot 1.</p>
                    </div>
                    <div
                      onClick={() => navigate("video", 2)}
                      className={cn(
                        "p-4 rounded-xl border cursor-pointer transition-all",
                        isDarkSpace
                          ? "bg-white/5 border-white/10 hover:border-white/20"
                          : "bg-black/5 border-black/10 hover:border-black/20"
                      )}
                    >
                      <div className="font-semibold text-sm mb-1">🎬 VideoPlayer</div>
                      <p className="text-xs opacity-70">Theater-mode video player with framer-motion controls.</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Level 0: Components Root */
                <div className="max-w-2xl">
                  <div className="text-xs text-neutral-400 font-mono mb-1">
                    Design System / Root Level 0
                  </div>
                  <h1 className="text-2xl font-bold mb-3">Anti Component Library</h1>
                  <p className={cn("text-xs sm:text-sm mb-5", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                    Root index of Anti user interface primitives and interactive widgets.
                  </p>
                  <button
                    onClick={() => navigate("components", 2)}
                    className="px-4 py-2 rounded-lg bg-[#6a5cff] text-white text-xs font-semibold hover:bg-[#5b4df2] transition-colors"
                  >
                    Open Breadcrumb Component (Level 2) →
                  </button>
                </div>
              )}
            </div>
          ) : activeTab === "customer" ? (
            /* View 2: Customer Portal Tab (Matches Screenshot 2) */
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                    Screenshot 2 Reference · Verified Origin
                  </span>
                  <span className="text-xs opacity-50 font-mono">
                    {activeLevel === 0 ? "Root Level 0" : activeLevel === 1 ? "Section Level 1" : "Page Level 2"}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">customer.beste.co</h1>
                <p className={cn("text-xs sm:text-sm leading-relaxed mb-6", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                  {activeLevel === 0
                    ? "Verified secure root domain for the Beste Co customer workspace. Top bar displays [ 🔒 ] customer.beste.co verbatim."
                    : activeLevel === 1
                    ? "Viewing projects directory under customer.beste.co."
                    : "Viewing anti-suite deployment configuration."}
                </p>

                {/* Dashboard Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  <div
                    className={cn(
                      "p-3.5 rounded-xl border",
                      isDarkSpace ? "bg-[#18181d] border-white/10" : "bg-[#f7f6f2] border-black/10"
                    )}
                  >
                    <div className="text-[10px] font-mono opacity-50 mb-1">Status</div>
                    <div className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Active (99.98%)
                    </div>
                  </div>
                  <div
                    className={cn(
                      "p-3.5 rounded-xl border",
                      isDarkSpace ? "bg-[#18181d] border-white/10" : "bg-[#f7f6f2] border-black/10"
                    )}
                  >
                    <div className="text-[10px] font-mono opacity-50 mb-1">Partition</div>
                    <div className="text-sm font-semibold font-mono">work-isolated</div>
                  </div>
                  <div
                    className={cn(
                      "p-3.5 rounded-xl border",
                      isDarkSpace ? "bg-[#18181d] border-white/10" : "bg-[#f7f6f2] border-black/10"
                    )}
                  >
                    <div className="text-[10px] font-mono opacity-50 mb-1">Team Seats</div>
                    <div className="text-sm font-semibold">42 / 50 Active</div>
                  </div>
                </div>

                {/* Navigation drill-down controls */}
                <div
                  className={cn(
                    "p-4 rounded-xl border space-y-3",
                    isDarkSpace ? "bg-[#18181d] border-white/10" : "bg-[#f7f6f2] border-black/10"
                  )}
                >
                  <div className="text-xs font-semibold">Drill into Customer Hierarchy:</div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      onClick={() => navigate("customer", 0)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg border font-medium transition-all",
                        activeLevel === 0
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                          : isDarkSpace
                          ? "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300"
                          : "bg-black/5 border-black/10 hover:bg-black/10 text-neutral-700"
                      )}
                    >
                      Level 0: customer.beste.co
                    </button>
                    <button
                      onClick={() => navigate("customer", 1)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg border font-medium transition-all",
                        activeLevel === 1
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                          : isDarkSpace
                          ? "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300"
                          : "bg-black/5 border-black/10 hover:bg-black/10 text-neutral-700"
                      )}
                    >
                      Level 1: &gt; projects
                    </button>
                    <button
                      onClick={() => navigate("customer", 2)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg border font-medium transition-all",
                        activeLevel === 2
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                          : isDarkSpace
                          ? "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300"
                          : "bg-black/5 border-black/10 hover:bg-black/10 text-neutral-700"
                      )}
                    >
                      Level 2: &gt; anti-suite
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === "video" ? (
            /* View 3: VideoPlayer Showcase Tab */
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-start">
              <div className="w-full max-w-2xl mb-4 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                    Interactive Video Component
                  </span>
                  <span className="text-xs opacity-50 font-mono">
                    Breadcrumb: [ 🏠 ] &gt; Components &gt; VideoPlayer
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold">Anti Video Player Showcase</h1>
                <p className={cn("text-xs sm:text-sm mt-1", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                  Full-featured custom video player with framer-motion controls, custom seek slider, volume scrubbing, and playback speeds.
                </p>
              </div>

              {/* Embedded VideoPlayer Component */}
              <div className="w-full max-w-2xl mb-5">
                <VideoPlayer
                  src="https://videos.pexels.com/video-files/30333849/13003128_2560_1440_25fps.mp4"
                  poster="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop"
                  className="shadow-2xl border border-white/10"
                />
              </div>

              {/* Technical features of VideoPlayer */}
              <div
                className={cn(
                  "w-full max-w-2xl p-4 rounded-xl border text-xs grid grid-cols-1 sm:grid-cols-2 gap-3",
                  isDarkSpace ? "bg-[#18181d] border-white/10 text-neutral-300" : "bg-[#f5f4f0] border-black/10 text-neutral-700"
                )}
              >
                <div>
                  <div className="font-semibold text-sm mb-1">✨ Framer Motion Controls</div>
                  <p className="opacity-80">Floating pill controls with smooth spring enter/exit and hover animations.</p>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1">🛡️ Error Resilient</div>
                  <p className="opacity-80">Guarded .play() Promise handling and NaN-safe time formatting.</p>
                </div>
              </div>
            </div>
          ) : activeTab === "split" ? (
            /* View 4: Split View (2 Panes side-by-side) */
            <div
              className={cn(
                "flex w-full h-full divide-x",
                isDarkSpace ? "divide-neutral-800" : "divide-neutral-200"
              )}
            >
              {/* Left Pane: Wikipedia */}
              <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 text-sm">
                <div
                  className={cn(
                    "border-b pb-2 mb-3 flex items-center justify-between",
                    isDarkSpace ? "border-neutral-800" : "border-neutral-200"
                  )}
                >
                  <span className="text-xs font-mono opacity-50">Pane 1 · Wikipedia</span>
                  <button onClick={() => navigate("wiki", 2)} className="text-xs text-[#6a5cff] hover:underline">
                    Maximize
                  </button>
                </div>
                <h1 className="text-xl sm:text-2xl font-serif font-bold mb-2">Web browser</h1>
                <p className={cn("text-xs sm:text-sm leading-relaxed mb-3", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                  A <b>web browser</b> is an application for accessing the World Wide Web. Anti rethinks traditional tabs by grouping tabs into vertical sidebars and spaces with native tracker blocking.
                </p>
                <div
                  className={cn(
                    "p-3 rounded-lg text-xs",
                    isDarkSpace ? "bg-neutral-800/60 text-neutral-300" : "bg-neutral-100 text-neutral-600"
                  )}
                >
                  <span className="font-semibold block mb-1">Architecture Highlights</span>
                  Vertical spaces · Fractional order keys · Ghostery tracker blocking · Electron 35
                </div>
              </div>

              {/* Right Pane: MDN Web Docs */}
              <div
                className={cn(
                  "flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 text-sm",
                  isDarkSpace ? "bg-neutral-900/40" : "bg-neutral-50/50"
                )}
              >
                <div
                  className={cn(
                    "border-b pb-2 mb-3 flex items-center justify-between",
                    isDarkSpace ? "border-neutral-800" : "border-neutral-200"
                  )}
                >
                  <span className="text-xs font-mono opacity-50">Pane 2 · MDN Web Docs</span>
                  <button onClick={() => navigate("split", 2)} className="text-xs opacity-50">
                    50% split
                  </button>
                </div>
                <h2 className="text-lg sm:text-xl font-bold mb-2">Web APIs &amp; Standards</h2>
                <p className={cn("text-xs sm:text-sm leading-relaxed mb-3", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                  Anti runs full standard WebKit / Chromium web APIs with WebContents isolation, multi-profile partitions and hardware-accelerated rendering.
                </p>
                <pre className="p-2.5 rounded-lg bg-neutral-900 text-neutral-100 text-[11px] font-mono overflow-x-auto">
                  <code>window.anti.toggleSidebar();</code>
                </pre>
              </div>
            </div>
          ) : activeTab === "github" ? (
            /* View 5: GitHub Repo View */
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              <div
                className={cn(
                  "flex items-center justify-between border-b pb-4 mb-5",
                  isDarkSpace ? "border-neutral-800" : "border-neutral-200"
                )}
              >
                <div>
                  <div className="text-xs text-[#6a5cff] font-medium mb-1">Public Repository</div>
                  <h1 className="text-xl sm:text-2xl font-bold font-mono">antibrowser / anti</h1>
                </div>
                <div className="flex gap-2">
                  <span
                    className={cn(
                      "px-3 py-1 rounded-md text-xs border font-medium",
                      isDarkSpace ? "border-neutral-700 bg-neutral-800 text-neutral-200" : "border-neutral-300 bg-neutral-100 text-neutral-800"
                    )}
                  >
                    ⭐ 2.4k
                  </span>
                </div>
              </div>
              <p className={cn("text-sm mb-4", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                A lightweight, open-source Arc-style browser built on Electron. Tabs live in a sidebar, spaces organize your workflow, and split view tiles up to four panes.
              </p>
              <div
                className={cn(
                  "rounded-xl border divide-y text-xs font-mono",
                  isDarkSpace
                    ? "border-neutral-800 divide-neutral-800"
                    : "border-neutral-200 divide-neutral-200"
                )}
              >
                <div className={cn("p-2.5 flex items-center justify-between", isDarkSpace ? "bg-neutral-900/50" : "bg-neutral-50")}>
                  <span>src/main/</span>
                  <span className="text-neutral-400">Core browser engine</span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <span>src/renderer/</span>
                  <span className="text-neutral-400">Sidebar, command bar, settings</span>
                </div>
                <div className={cn("p-2.5 flex items-center justify-between", isDarkSpace ? "bg-neutral-900/50" : "bg-neutral-50")}>
                  <span>ios/Anti/</span>
                  <span className="text-neutral-400">iOS companion app (SwiftUI)</span>
                </div>
              </div>
            </div>
          ) : (
            /* View 6: Wikipedia Article View (Default) */
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              <div className="max-w-2xl">
                <div className="text-xs text-neutral-400 mb-1 font-mono">Wikipedia</div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold mb-3">Web browser</h1>
                <p className={cn("text-sm sm:text-base leading-relaxed mb-4", isDarkSpace ? "text-neutral-300" : "text-neutral-700")}>
                  A <b>web browser</b> is application software for accessing the World Wide Web or a local website. When a user requests a web page from a particular website, the browser retrieves its files from an Internet-connected web server and displays the page on the user's screen.
                </p>
                <div
                  className={cn(
                    "p-4 rounded-xl border mb-5",
                    isDarkSpace
                      ? "border-neutral-800 bg-neutral-900/60"
                      : "border-neutral-200 bg-neutral-50"
                  )}
                >
                  <h3 className="font-semibold text-sm mb-2">Anti Design Principles</h3>
                  <ul className={cn("text-xs space-y-1.5 list-disc list-inside", isDarkSpace ? "text-neutral-400" : "text-neutral-600")}>
                    <li><b>Left Sidebar:</b> Tabs run vertically with live favicons and close triggers under pointer</li>
                    <li><b>Spaces:</b> Independent contexts for Personal, Work, Research with unique themes</li>
                    <li><b>Split View:</b> Up to four panes side-by-side with zero reload</li>
                    <li><b>Native Ad Blocking:</b> EasyList &amp; uBlock Origin rules embedded</li>
                  </ul>
                </div>
                <p className="text-xs text-neutral-500 italic">
                  Press <b>⌘S</b> on your keyboard or click the top-left toggle to collapse the sidebar.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Interactive Command Bar Overlay (⌘T) */}
      {commandOpen && (
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 z-30 animate-in fade-in duration-150"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-11/12 max-w-lg rounded-xl bg-[#26262d] text-white border border-white/10 shadow-2xl p-2 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center px-3 py-2 border-b border-white/10">
              <span className="text-sm opacity-50 mr-2">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tabs, enter URL, or navigate..."
                autoFocus
                className="w-full bg-transparent text-sm outline-none text-white placeholder-neutral-500"
              />
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 font-mono text-neutral-400">Esc</span>
            </div>
            <div className="py-2 max-h-56 overflow-y-auto text-xs space-y-1">
              {[
                { title: "Components / Breadcrumb", space: "Personal", tab: "components" as const, level: 2 },
                { title: "customer.beste.co — Customer Portal", space: "Work", tab: "customer" as const, level: 0 },
                { title: "Anti Tour — VideoPlayer Showcase", space: "Personal", tab: "video" as const, level: 2 },
                { title: "Web browser — Wikipedia", space: "Personal", tab: "wiki" as const, level: 2 },
                { title: "anti / repository — GitHub", space: "Personal", tab: "github" as const, level: 2 },
                { title: "Split: Wikipedia & MDN Docs", space: "Personal", tab: "split" as const, level: 2 },
              ]
                .filter((item) => !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      navigate(item.tab, item.level);
                      setCommandOpen(false);
                      showToast(`Switched to ${item.title}`);
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <span className="font-medium truncate">{item.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-neutral-300 shrink-0">
                      {item.space}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Helper Hint Badge */}
      <div className="absolute bottom-3 right-3 z-20 pointer-events-none">
        <span
          className={cn(
            "px-2.5 py-1 rounded-full text-[10px] font-medium backdrop-blur-md shadow-lg border",
            isDarkSpace
              ? "bg-black/70 text-white border-white/10"
              : "bg-white/80 text-neutral-900 border-black/10"
          )}
        >
          ✨ Interactive preview · Click breadcrumb segments or ⌘T
        </span>
      </div>

      {/* In-browser Toast Notification */}
      {toastMsg && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-in fade-in slide-in-from-top-2 duration-200">
          <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-neutral-900/90 text-white shadow-xl border border-white/15 backdrop-blur-md">
            {toastMsg}
          </span>
        </div>
      )}
    </div>
  );
}
