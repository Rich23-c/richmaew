"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import FallingBeadsCanvas from "@/components/FallingBeadsCanvas";
import FloatingControlBar from "@/components/FloatingControlBar";
import IroningTimerModal, { type BeadSizePreset } from "@/components/IroningTimerModal";
import ThemePickerModal from "@/components/ThemePickerModal";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  applyFestivalThemeToDocument,
  BASE_THEMES,
  loadSavedThemeSelection,
  resolveActiveTheme,
  type FestivalThemeConfig,
  type ThemeSelection,
} from "@/lib/themeManager";

const PRESET_SECONDS: Record<BeadSizePreset, number> = {
  midi: 15,
  mini: 10,
};

export default function HomePage() {
  // 1. Year-Round 40-Festival Theme State (SSR-safe Pastel Craft initial -> resolves date/localStorage on mount)
  const [selection, setSelection] = useState<ThemeSelection>("auto");
  const [activeTheme, setActiveTheme] = useState<FestivalThemeConfig>(BASE_THEMES[0]);
  const [autoDetectedFestival, setAutoDetectedFestival] = useState<FestivalThemeConfig | null>(null);
  const [themePickerOpen, setThemePickerOpen] = useState(false);

  // 2. Web Audio ASMR State (always muted by default)
  const [asmrEnabled, setAsmrEnabled] = useState(false);

  // 3. Ironing Timer State (lives at page level so countdown persists even if modal closes)
  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [preset, setPreset] = useState<BeadSizePreset>("midi");
  const [durationSec, setDurationSec] = useState<number>(PRESET_SECONDS.midi);
  const [remainingMs, setRemainingMs] = useState<number>(PRESET_SECONDS.midi * 1000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  const endTimestampRef = useRef<number>(0);

  // Restore saved selection (or auto-detect live festival date) on client mount
  useEffect(() => {
    const { selection: savedSel, fromQuery } = loadSavedThemeSelection();
    const { theme, autoDetectedFestival: detected } = resolveActiveTheme(savedSel, new Date());
    setSelection(savedSel);
    setActiveTheme(theme);
    setAutoDetectedFestival(detected);
    applyFestivalThemeToDocument(theme, fromQuery ? null : savedSel);
  }, []);

  const handleSelectTheme = useCallback((nextSel: ThemeSelection) => {
    const { theme, autoDetectedFestival: detected } = resolveActiveTheme(nextSel, new Date());
    setSelection(nextSel);
    setActiveTheme(theme);
    setAutoDetectedFestival(detected);
    applyFestivalThemeToDocument(theme, nextSel);
  }, []);

  const handleToggleAsmr = useCallback(() => {
    const next = audioAsmr.toggle();
    setAsmrEnabled(next);
  }, []);

  // Smooth 60fps RAF countdown engine for the Ironing Timer progress ring & 3x3 melting beads
  useEffect(() => {
    if (!timerRunning) return;
    let rafId = 0;

    const tick = () => {
      const left = Math.max(0, endTimestampRef.current - performance.now());
      setRemainingMs(left);
      if (left <= 0) {
        setTimerRunning(false);
        setTimerCompleted(true);
        audioAsmr.playTimerCompleteChime();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [timerRunning]);

  const handleSelectPreset = useCallback((nextPreset: BeadSizePreset) => {
    const secs = PRESET_SECONDS[nextPreset];
    setPreset(nextPreset);
    setDurationSec(secs);
    setRemainingMs(secs * 1000);
    setTimerRunning(false);
    setTimerCompleted(false);
  }, []);

  const handleAdjustDuration = useCallback(
    (delta: number) => {
      if (timerRunning) return;
      const next = Math.max(3, Math.min(60, durationSec + delta));
      setDurationSec(next);
      setRemainingMs(next * 1000);
      setTimerCompleted(false);
    },
    [timerRunning, durationSec]
  );

  const handleToggleRun = useCallback(() => {
    if (timerRunning) {
      const left = Math.max(0, endTimestampRef.current - performance.now());
      setRemainingMs(left);
      setTimerRunning(false);
      return;
    }

    const startMs = remainingMs <= 0 || timerCompleted ? durationSec * 1000 : remainingMs;
    setTimerCompleted(false);
    setRemainingMs(startMs);
    endTimestampRef.current = performance.now() + startMs;
    setTimerRunning(true);
  }, [timerRunning, remainingMs, timerCompleted, durationSec]);

  const handleResetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerCompleted(false);
    setRemainingMs(durationSec * 1000);
  }, [durationSec]);

  const isFestivalMode = activeTheme.category !== "base";

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-400">
      {/* Subtle Ambient Vignette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          background: activeTheme.isDark
            ? "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,255,255,0.06) 0%, transparent 72%)"
            : "radial-gradient(ellipse 80% 55% at 50% 0%, var(--stage-glow) 0%, transparent 72%)",
        }}
      />

      {/* 60fps HiDPI Falling 3D Cylindrical Perler Beads + Festival Pixel Gimmick Sprites */}
      <FallingBeadsCanvas theme={activeTheme} />

      {/* Minimalist Sticky Header */}
      <header className="editorial-surface sticky top-0 z-30 h-16 border-x-0 border-t-0 sm:h-[68px]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-center gap-3 px-4 sm:px-6">
          <a
            href="#tutorial"
            onClick={() => audioAsmr.playPlasticClick(0.65)}
            className="flex items-center gap-2.5"
          >
            <img
              src="/rich-shop-mango.png"
              alt="RICH SHOP Logo"
              width={42}
              height={42}
              className="h-9 w-9 object-contain sm:h-10 sm:w-10"
            />
            <span className="font-heading text-lg font-bold tracking-[0.14em] text-[var(--text-primary)] sm:text-xl">
              RICH SHOP
            </span>
          </a>
        </div>
      </header>

      {/* Cute Festival Welcome Strip Under Logo (shown exclusively in Festival Mode) */}
      {isFestivalMode && (
        <div className="relative z-20 mx-auto mt-3 flex max-w-4xl justify-center px-4">
          <div className="editorial-pill-surface inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full px-4 py-1.5 text-center shadow-sm">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <span aria-hidden="true">{activeTheme.emoji}</span>
              <span>{activeTheme.name}</span>
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-[var(--border-subtle)] sm:inline-block" />
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {activeTheme.greeting}
            </span>
            <button
              type="button"
              onClick={() => {
                audioAsmr.playPlasticClick(0.75);
                setThemePickerOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--accent-contrast)] transition hover:opacity-90"
            >
              <Sparkles className="h-2.5 w-2.5" />
              <span>เปลี่ยนธีม</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Layer (z-10 cleanly above falling beads, preserving 6-step 3D carousel ring) */}
      <main className="relative z-10 pb-28">
        <TutorialCarouselRing />
      </main>

      {/* Floating Capsule Control Bar: 40-Festival Picker Trigger + ASMR + Ironing Timer */}
      <FloatingControlBar
        activeTheme={activeTheme}
        selection={selection}
        onOpenThemePicker={() => setThemePickerOpen(true)}
        asmrEnabled={asmrEnabled}
        onToggleAsmr={handleToggleAsmr}
        onOpenTimer={() => setTimerModalOpen(true)}
        timerRunning={timerRunning}
        timerRemainingSec={Math.ceil(remainingMs / 1000)}
      />

      {/* 5-Tab Year-Round 40-Festival Theme Picker Modal/Drawer */}
      <ThemePickerModal
        open={themePickerOpen}
        onClose={() => setThemePickerOpen(false)}
        selection={selection}
        activeTheme={activeTheme}
        autoDetectedFestival={autoDetectedFestival}
        onSelectTheme={handleSelectTheme}
      />

      {/* Minimal Floating Ironing Timer Modal with 3x3 Melting Beads Animation */}
      <IroningTimerModal
        open={timerModalOpen}
        onClose={() => setTimerModalOpen(false)}
        preset={preset}
        onSelectPreset={handleSelectPreset}
        durationSec={durationSec}
        onAdjustDuration={handleAdjustDuration}
        remainingMs={remainingMs}
        isRunning={timerRunning}
        completed={timerCompleted}
        onToggleRun={handleToggleRun}
        onReset={handleResetTimer}
        theme={activeTheme}
      />
    </div>
  );
}
