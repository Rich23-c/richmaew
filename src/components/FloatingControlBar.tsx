"use client";

import { ChevronUp, Timer, VolumeX } from "lucide-react";
import { audioAsmr } from "@/lib/audioAsmr";
import type { FestivalThemeConfig, ThemeSelection } from "@/lib/themeManager";

interface FloatingControlBarProps {
  activeTheme: FestivalThemeConfig;
  selection: ThemeSelection;
  onOpenThemePicker: () => void;
  asmrEnabled: boolean;
  onToggleAsmr: () => void;
  onOpenTimer: () => void;
  timerRunning: boolean;
  timerRemainingSec: number;
  showThemePicker?: boolean;
  showAsmr?: boolean;
  showTimer?: boolean;
}

export default function FloatingControlBar({
  activeTheme,
  selection,
  onOpenThemePicker,
  asmrEnabled,
  onToggleAsmr,
  onOpenTimer,
  timerRunning,
  timerRemainingSec,
  showThemePicker = true,
  showAsmr = true,
  showTimer = true,
}: FloatingControlBarProps) {
  if (!showThemePicker && !showAsmr && !showTimer) {
    return null;
  }

  return (
    <div
      data-no-shockwave="true"
      className="fixed right-3 bottom-3 z-40 flex flex-col items-end sm:right-5 sm:bottom-5"
    >
      {/* Minimalist Floating Capsule Pill Bar: Festival Theme Picker + ASMR + Ironing Timer */}
      <div className="editorial-pill-surface inline-flex items-center gap-1 rounded-full p-1.5 shadow-xl">
        {/* 1. Festival Theme Picker Modal Trigger */}
        {showThemePicker && (
          <button
            type="button"
            data-theme-switcher-btn="true"
            onClick={() => {
              audioAsmr.playPlasticClick(0.75);
              onOpenThemePicker();
            }}
            aria-label="เปิดหน้าต่างเลือกธีมเทศกาล"
            className="inline-flex h-9 max-w-[175px] cursor-pointer items-center gap-2 rounded-full px-3 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-card)] sm:max-w-[215px]"
          >
            <span
              style={{ backgroundColor: activeTheme.accent }}
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--border-strong)]"
            />
            <span className="truncate font-semibold">
              {activeTheme.emoji} {selection === "auto" ? `Auto · ${activeTheme.name}` : activeTheme.name}
            </span>
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          </button>
        )}

        {showThemePicker && (showAsmr || showTimer) && (
          <span aria-hidden="true" className="h-4 w-px bg-[var(--border-subtle)]" />
        )}

        {/* 2. ASMR Sound Mode Toggle (Muted by default + animated micro sound-waves when active) */}
        {showAsmr && (
          <button
            type="button"
            onClick={onToggleAsmr}
            aria-pressed={asmrEnabled}
            aria-label={asmrEnabled ? "ปิดเสียง ASMR เม็ดบีด" : "เปิดเสียง ASMR เม็ดบีด"}
            title={asmrEnabled ? "ASMR: เปิดเสียง" : "ASMR: ปิดเสียง"}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
              asmrEnabled
                ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            }`}
          >
            {asmrEnabled ? (
              <>
                <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                  <span className="asmr-wave-bar h-2 w-[2px] rounded-full bg-current" />
                  <span
                    className="asmr-wave-bar h-3.5 w-[2px] rounded-full bg-current"
                    style={{ animationDelay: "0.18s" }}
                  />
                  <span
                    className="asmr-wave-bar h-2.5 w-[2px] rounded-full bg-current"
                    style={{ animationDelay: "0.34s" }}
                  />
                </span>
                <span className="hidden font-mono-code text-[11px] font-semibold sm:inline">
                  ASMR
                </span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4" />
                <span className="hidden font-mono-code text-[11px] font-medium sm:inline">
                  Mute
                </span>
              </>
            )}
          </button>
        )}

        {showAsmr && showTimer && (
          <span aria-hidden="true" className="h-4 w-px bg-[var(--border-subtle)]" />
        )}

        {/* 3. Ironing Timer Modal Trigger */}
        {showTimer && (
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.8);
              onOpenTimer();
            }}
            aria-label="เปิดจับเวลารีดเม็ดบีด"
            title="จับเวลารีดเม็ดบีด"
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
              timerRunning
                ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
            }`}
          >
            <Timer className="h-4 w-4" />
            <span className="font-mono-code text-[11px] font-semibold tabular-nums">
              {timerRunning ? `${timerRemainingSec}s` : "Timer"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
