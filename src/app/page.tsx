"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FallingBeadsCanvas from "@/components/FallingBeadsCanvas";
import FloatingControlBar from "@/components/FloatingControlBar";
import IroningTimerModal, { type BeadSizePreset } from "@/components/IroningTimerModal";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  applyThemeToDocument,
  getEditorialTheme,
  loadSavedTheme,
  type EditorialThemeId,
} from "@/lib/themeManager";

const PRESET_SECONDS: Record<BeadSizePreset, number> = {
  midi: 15,
  mini: 10,
};

export default function HomePage() {
  // 1. Minimalist Editorial Theme State (SSR-safe default -> restores localStorage on mount)
  const [themeId, setThemeId] = useState<EditorialThemeId>("minimal-light");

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

  // Restore persisted theme on mount (query preview does not overwrite saved preference)
  useEffect(() => {
    const { theme, fromQuery } = loadSavedTheme();
    setThemeId(theme);
    applyThemeToDocument(theme, !fromQuery);
  }, []);

  const handleChangeTheme = useCallback((nextTheme: EditorialThemeId) => {
    setThemeId(nextTheme);
    applyThemeToDocument(nextTheme);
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
      // Pause
      const left = Math.max(0, endTimestampRef.current - performance.now());
      setRemainingMs(left);
      setTimerRunning(false);
      return;
    }

    // Start (or restart if already finished)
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

  const activeTheme = getEditorialTheme(themeId);

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-400">
      {/* Subtle Editorial Vignette Backdrop (keeps monochrome depth clean & uncluttered) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          background: activeTheme.isDark
            ? "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,255,255,0.045) 0%, transparent 72%)"
            : "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(17,17,17,0.03) 0%, transparent 72%)",
        }}
      />

      {/* Feature 1: Interactive 60fps HiDPI Falling 3D Cylindrical Donut Beads Canvas */}
      <FallingBeadsCanvas themeId={themeId} />

      {/* Minimalist Editorial Sticky Header (1px solid hairline + subtle Glassmorphism) */}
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

      {/* Main Content Layer (z-10 cleanly above falling beads, preserving scroll & 3D carousel ring) */}
      <main className="relative z-10 pb-28">
        <TutorialCarouselRing />
      </main>

      {/* Feature 2 & 3 & 4 Entry: Minimalist Apple-Style Floating Control Bar */}
      <FloatingControlBar
        themeId={themeId}
        onChangeTheme={handleChangeTheme}
        asmrEnabled={asmrEnabled}
        onToggleAsmr={handleToggleAsmr}
        onOpenTimer={() => setTimerModalOpen(true)}
        timerRunning={timerRunning}
        timerRemainingSec={Math.ceil(remainingMs / 1000)}
      />

      {/* Feature 4: Minimal Floating Ironing Timer Modal with 3x3 Melting Beads Animation */}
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
        themeId={themeId}
      />
    </div>
  );
}
