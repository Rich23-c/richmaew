"use client";

import { Check, Timer, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  EDITORIAL_THEME_ORDER,
  EDITORIAL_THEMES,
  getEditorialTheme,
  type EditorialThemeId,
} from "@/lib/themeManager";

interface FloatingControlBarProps {
  themeId: EditorialThemeId;
  onChangeTheme: (id: EditorialThemeId) => void;
  asmrEnabled: boolean;
  onToggleAsmr: () => void;
  onOpenTimer: () => void;
  timerRunning: boolean;
  timerRemainingSec: number;
}

export default function FloatingControlBar({
  themeId,
  onChangeTheme,
  asmrEnabled,
  onToggleAsmr,
  onOpenTimer,
  timerRunning,
  timerRemainingSec,
}: FloatingControlBarProps) {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setThemeMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [themeMenuOpen]);

  const activeTheme = getEditorialTheme(themeId);

  return (
    <div
      ref={containerRef}
      data-no-shockwave="true"
      className="fixed right-3 bottom-3 z-40 flex flex-col items-end sm:right-5 sm:bottom-5"
    >
      {/* Minimalist Theme Popover */}
      {themeMenuOpen && (
        <div
          role="dialog"
          aria-label="เลือกธีมสีหน้าเว็บ"
          className="editorial-pill-surface mb-2.5 w-[236px] overflow-hidden rounded-2xl p-2 shadow-2xl"
        >
          <p className="px-2.5 pt-1 pb-2 font-mono-code text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)]">
            APPEARANCE
          </p>
          <div className="space-y-1">
            {EDITORIAL_THEME_ORDER.map((id) => {
              const cfg = EDITORIAL_THEMES[id];
              const isSelected = id === themeId;
              return (
                <button
                  key={id}
                  type="button"
                  data-theme-option={id}
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.85);
                    onChangeTheme(id);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition ${
                    isSelected
                      ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex -space-x-1">
                      {cfg.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                        />
                      ))}
                    </span>
                    <span>
                      <span className="block leading-tight">{cfg.label}</span>
                      <span
                        className={`block text-[10px] ${
                          isSelected
                            ? "text-[var(--accent-contrast)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {cfg.labelTh}
                      </span>
                    </span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Apple-Style Minimalist Floating Capsule Pill Bar */}
      <div className="editorial-pill-surface inline-flex items-center gap-1 rounded-full p-1.5 shadow-xl">
        {/* 1. Theme Switcher Pill */}
        <button
          type="button"
          data-theme-switcher-btn="true"
          onClick={() => {
            audioAsmr.playPlasticClick(0.75);
            setThemeMenuOpen((v) => !v);
          }}
          aria-expanded={themeMenuOpen}
          aria-label="สลับธีมสี"
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-card)]"
        >
          <span
            style={{ backgroundColor: activeTheme.accentHex }}
            className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)]"
          />
          <span className="font-mono-code text-[11px] font-semibold tracking-tight">
            {activeTheme.shortLabel}
          </span>
        </button>

        <span aria-hidden="true" className="h-4 w-px bg-[var(--border-subtle)]" />

        {/* 2. ASMR Sound Mode Toggle (Muted by default + animated micro sound-waves when active) */}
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

        <span aria-hidden="true" className="h-4 w-px bg-[var(--border-subtle)]" />

        {/* 3. Ironing Timer Modal Trigger */}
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
      </div>
    </div>
  );
}
