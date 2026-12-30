"use client";

import { Megaphone, Settings, Sparkles, Wrench } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import FallingBeadsCanvas from "@/components/FallingBeadsCanvas";
import FloatingControlBar from "@/components/FloatingControlBar";
import IroningTimerModal, { type BeadSizePreset } from "@/components/IroningTimerModal";
import ThemePickerModal from "@/components/ThemePickerModal";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  ADMIN_CONFIG_STORAGE_KEY,
  DEFAULT_SITE_CONFIG,
  loadActiveSiteConfig,
  readLocalAdminConfig,
  recordStorefrontPageView,
  recordThemeUsage,
  recordTimerStartUsage,
  type SiteAdminConfig,
} from "@/lib/siteConfig";
import {
  applyFestivalThemeToDocument,
  BASE_THEMES,
  loadSavedThemeSelection,
  resolveActiveTheme,
  type FestivalThemeConfig,
  type ThemeSelection,
} from "@/lib/themeManager";

export default function HomePage() {
  // 0. Client-Side Admin Config (localStorage priority -> /site-config.json fallback)
  const [siteConfig, setSiteConfig] = useState<SiteAdminConfig>(DEFAULT_SITE_CONFIG);

  // 1. Year-Round 40-Festival Theme State (SSR-safe Pastel Craft initial -> resolves date/admin/localStorage on mount)
  const [selection, setSelection] = useState<ThemeSelection>("auto");
  const [activeTheme, setActiveTheme] = useState<FestivalThemeConfig>(BASE_THEMES[0]);
  const [autoDetectedFestival, setAutoDetectedFestival] = useState<FestivalThemeConfig | null>(null);
  const [themePickerOpen, setThemePickerOpen] = useState(false);

  // 2. Web Audio ASMR State (always muted by default)
  const [asmrEnabled, setAsmrEnabled] = useState(false);

  // 3. Ironing Timer State (lives at page level so countdown persists even if modal closes)
  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [preset, setPreset] = useState<BeadSizePreset>("midi");
  const [durationSec, setDurationSec] = useState<number>(DEFAULT_SITE_CONFIG.timer.midiSec);
  const [remainingMs, setRemainingMs] = useState<number>(DEFAULT_SITE_CONFIG.timer.midiSec * 1000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  const endTimestampRef = useRef<number>(0);
  const pageViewRecordedRef = useRef<boolean>(false);
  const presetRef = useRef<BeadSizePreset>(preset);
  const timerRunningRef = useRef<boolean>(timerRunning);

  presetRef.current = preset;
  timerRunningRef.current = timerRunning;

  const syncThemeFromConfig = useCallback((cfg: SiteAdminConfig) => {
    const { selection: savedSel, fromQuery } = loadSavedThemeSelection();
    const effectiveSelection: ThemeSelection = fromQuery
      ? savedSel
      : cfg.festivalOverride !== "auto"
        ? cfg.festivalOverride
        : savedSel;

    const { theme, autoDetectedFestival: detected } = resolveActiveTheme(
      effectiveSelection,
      new Date()
    );
    setSelection(effectiveSelection);
    setActiveTheme(theme);
    setAutoDetectedFestival(detected);
    // Avoid overwriting user's saved preference when using query preview or admin override
    const persistSel =
      fromQuery || cfg.festivalOverride !== "auto" ? null : effectiveSelection;
    applyFestivalThemeToDocument(theme, persistSel);
  }, []);

  const syncTimerFromConfig = useCallback((cfg: SiteAdminConfig) => {
    if (timerRunningRef.current) return;
    const targetSec =
      presetRef.current === "midi" ? cfg.timer.midiSec : cfg.timer.miniSec;
    setDurationSec(targetSec);
    setRemainingMs(targetSec * 1000);
    setTimerCompleted(false);
  }, []);

  // Hydrate Admin Config, Theme, and record single Local Analytics page view on client mount
  useEffect(() => {
    let active = true;

    if (!pageViewRecordedRef.current) {
      pageViewRecordedRef.current = true;
      recordStorefrontPageView();
    }

    loadActiveSiteConfig().then((cfg) => {
      if (!active) return;
      setSiteConfig(cfg);
      syncThemeFromConfig(cfg);
      syncTimerFromConfig(cfg);
    });

    // Live cross-tab sync when Admin saves config in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ADMIN_CONFIG_STORAGE_KEY) return;
      const updated = readLocalAdminConfig();
      if (!updated) return;
      setSiteConfig(updated);
      syncThemeFromConfig(updated);
      syncTimerFromConfig(updated);
    };

    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, [syncThemeFromConfig, syncTimerFromConfig]);

  // Mute ASMR cleanly if admin disables ASMR Mode
  useEffect(() => {
    if (!siteConfig.features.asmrMode && asmrEnabled) {
      audioAsmr.setEnabled(false);
      setAsmrEnabled(false);
    }
  }, [siteConfig.features.asmrMode, asmrEnabled]);

  const handleSelectTheme = useCallback((nextSel: ThemeSelection) => {
    const { theme, autoDetectedFestival: detected } = resolveActiveTheme(nextSel, new Date());
    setSelection(nextSel);
    setActiveTheme(theme);
    setAutoDetectedFestival(detected);
    applyFestivalThemeToDocument(theme, nextSel);
    recordThemeUsage(theme.id);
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

  const handleSelectPreset = useCallback(
    (nextPreset: BeadSizePreset) => {
      const secs =
        nextPreset === "midi" ? siteConfig.timer.midiSec : siteConfig.timer.miniSec;
      setPreset(nextPreset);
      setDurationSec(secs);
      setRemainingMs(secs * 1000);
      setTimerRunning(false);
      setTimerCompleted(false);
    },
    [siteConfig.timer.midiSec, siteConfig.timer.miniSec]
  );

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
    recordTimerStartUsage();
  }, [timerRunning, remainingMs, timerCompleted, durationSec]);

  const handleResetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerCompleted(false);
    setRemainingMs(durationSec * 1000);
  }, [durationSec]);

  // Maintenance Mode Gate (controlled from /admin)
  if (siteConfig.maintenance.enabled) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-10 text-[#111111]">
        <div className="w-full max-w-md rounded-2xl border border-[#E5E5E7] bg-[#FFFFFF] p-8 text-center shadow-[0_12px_40px_-24px_rgba(17,17,17,0.12)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E5E7] bg-[#FAFAFA]">
            <Wrench className="h-5 w-5 text-[#111111]" />
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <img
              src="/rich-shop-mango.png"
              alt="RICH SHOP Logo"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
            <span className="font-heading text-sm font-bold tracking-[0.14em] text-[#111111]">
              RICH SHOP
            </span>
          </div>

          <h1 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#111111]">
            กำลังอัปเดตเว็บสักครู่
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
            {siteConfig.maintenance.message}
          </p>

          {siteConfig.maintenance.returnTime.trim().length > 0 && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5E5E7] bg-[#FAFAFA] px-4 py-1.5 text-xs font-semibold text-[#111111]">
              <span>เวลาที่คาดว่าจะกลับมาเปิด:</span>
              <span className="font-mono-code tabular-nums">
                {siteConfig.maintenance.returnTime}
              </span>
            </div>
          )}

          <div className="mt-7 border-t border-[#E5E5E7] pt-5">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E7] bg-[#FAFAFA] px-4 py-1.5 text-xs font-medium text-[#52525B] transition hover:border-[#111111] hover:text-[#111111]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>สำหรับผู้ดูแลระบบ (/admin)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isFestivalMode = activeTheme.category !== "base";
  const showAnnouncement =
    siteConfig.announcement.enabled && siteConfig.announcement.text.trim().length > 0;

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
      {siteConfig.features.fallingBeads && (
        <FallingBeadsCanvas
          theme={activeTheme}
          density={siteConfig.beads.density}
          gravityScale={siteConfig.beads.gravity}
          showSprites={siteConfig.beads.showSprites}
        />
      )}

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

      {/* Admin Announcement Banner Under Logo */}
      {showAnnouncement && (
        <div className="relative z-20 mx-auto mt-3 flex max-w-4xl justify-center px-4">
          <div
            role="status"
            className={`inline-flex max-w-full items-center gap-2 rounded-full border px-4 py-1.5 text-center text-xs font-semibold shadow-sm ${
              siteConfig.announcement.style === "theme"
                ? "border-[var(--accent-border)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                : activeTheme.isDark
                  ? "border-[#E5E5E7] bg-[#FFFFFF] text-[#0A0A0A]"
                  : "border-[#27272A] bg-[#111111] text-[#FFFFFF]"
            }`}
          >
            <Megaphone className="h-3.5 w-3.5 shrink-0" />
            <span className="leading-snug">{siteConfig.announcement.text.trim()}</span>
          </div>
        </div>
      )}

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
            {siteConfig.features.themePicker && (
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
            )}
          </div>
        </div>
      )}

      {/* Main Content Layer (z-10 cleanly above falling beads, preserving 6-step 3D carousel ring) */}
      <main className="relative z-10 pb-28">
        <TutorialCarouselRing stepOverrides={siteConfig.steps} />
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
        showThemePicker={siteConfig.features.themePicker}
        showAsmr={siteConfig.features.asmrMode}
        showTimer={siteConfig.features.ironingTimer}
      />

      {/* 5-Tab Year-Round 40-Festival Theme Picker Modal/Drawer */}
      <ThemePickerModal
        open={siteConfig.features.themePicker && themePickerOpen}
        onClose={() => setThemePickerOpen(false)}
        selection={selection}
        activeTheme={activeTheme}
        autoDetectedFestival={autoDetectedFestival}
        onSelectTheme={handleSelectTheme}
      />

      {/* Minimal Floating Ironing Timer Modal with 3x3 Melting Beads Animation */}
      <IroningTimerModal
        open={siteConfig.features.ironingTimer && timerModalOpen}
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
        midiSec={siteConfig.timer.midiSec}
        miniSec={siteConfig.timer.miniSec}
        completeMessage={siteConfig.timer.completeMessage}
      />
    </div>
  );
}
