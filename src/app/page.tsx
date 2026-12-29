"use client";

import { Calendar, Check, Palette, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FestiveParallaxBg from "@/components/FestiveParallaxBg";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { FESTIVE_THEMES, getSeasonalThemeByDate } from "@/lib/perlerData";
import type { FestiveThemeId, SeasonalThemeSelection } from "@/lib/types";

const THEME_ORDER: FestiveThemeId[] = [
  "newyear",
  "christmas",
  "cny",
  "valentine",
  "songkran",
  "halloween",
  "loykrathong",
  "default",
];

export default function HomePage() {
  // Deterministic SSR initial state (zero timezone/build-date hydration mismatch);
  // resolves live client calendar date + optional ?theme= query param immediately on mount.
  const [autoThemeId, setAutoThemeId] = useState<FestiveThemeId>("default");
  const [selection, setSelection] = useState<SeasonalThemeSelection>("auto");
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAutoThemeId(getSeasonalThemeByDate(new Date()));
    try {
      const paramTheme = new URLSearchParams(window.location.search).get("theme") as FestiveThemeId | null;
      if (paramTheme && FESTIVE_THEMES[paramTheme]) {
        setSelection(paramTheme);
      }
    } catch {}
  }, []);

  // Dismiss theme popover on Escape key or click outside
  useEffect(() => {
    if (!switcherOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        switcherContainerRef.current &&
        target &&
        !switcherContainerRef.current.contains(target)
      ) {
        setSwitcherOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [switcherOpen]);

  const activeThemeId: FestiveThemeId = selection === "auto" ? autoThemeId : selection;
  const activeTheme = FESTIVE_THEMES[activeThemeId];
  const isDarkSky = activeTheme.isDarkSky;

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Dynamic Seasonal Background (Canvas + Layered SVG Horizons + Adaptive Lighting) */}
      <FestiveParallaxBg themeId={activeThemeId} />

      {/* Sticky Glass Navbar (adapts smoothly to light & dark-sky festivals) */}
      <header
        className={`sticky top-0 z-40 h-16 border-b backdrop-blur-lg transition-colors duration-500 sm:h-[68px] ${
          isDarkSky
            ? "border-white/15 bg-slate-950/65 text-white"
            : "border-white/70 bg-white/78 text-slate-950"
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-center gap-3 px-4 sm:px-6">
          <a href="#tutorial" className="flex items-center gap-2.5">
            <img
              src="/rich-shop-mango.png"
              alt="RICH SHOP Logo"
              width={44}
              height={44}
              className="h-10 w-10 object-contain drop-shadow-2xs sm:h-11 sm:w-11"
            />
            <span
              className={`font-heading text-lg font-bold tracking-wider transition-colors duration-500 sm:text-xl ${
                isDarkSky ? "text-white" : "text-slate-950"
              }`}
            >
              RICH SHOP
            </span>
          </a>
        </div>
      </header>

      <main className="relative z-10 pb-24">
        {/* 6-Step Circular Carousel Ring + Fullscreen 3D Modal */}
        <TutorialCarouselRing isDarkSky={isDarkSky} />
      </main>

      {/* Unobtrusive Collapsible Seasonal Theme Test Switcher */}
      <div
        ref={switcherContainerRef}
        className="fixed right-3 bottom-3 z-30 flex flex-col items-end sm:right-4 sm:bottom-4"
      >
        {switcherOpen && (
          <div
            role="dialog"
            aria-label="ทดสอบสลับธีมเทศกาล"
            className="mb-2.5 w-[calc(100vw-24px)] max-w-[356px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/96 p-3 text-slate-900 shadow-2xl backdrop-blur-xl"
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Calendar className="h-3.5 w-3.5 text-sky-600" />
                <span>สลับธีมเทศกาล (โหมดทดสอบ)</span>
              </div>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                aria-label="ปิดเมนูสลับธีม"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Auto date-detected option */}
            <button
              type="button"
              onClick={() => setSelection("auto")}
              className={`mb-2 flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition ${
                selection === "auto"
                  ? "bg-slate-900 font-bold text-white"
                  : "bg-slate-50 text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span>✨ อัตโนมัติ ({FESTIVE_THEMES[autoThemeId].labelTh})</span>
              {selection === "auto" && <Check className="h-3.5 w-3.5 text-sky-300" />}
            </button>

            {/* Compact 2-column grid showing ALL 8 seasonal themes cleanly with zero scrollbar clipping */}
            <div className="grid grid-cols-2 gap-1.5">
              {THEME_ORDER.map((id) => {
                const t = FESTIVE_THEMES[id];
                const isSelected = selection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-theme-option={id}
                    onClick={() => setSelection(id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-2 py-2 text-left text-[11px] transition ${
                      isSelected
                        ? "bg-slate-900 font-bold text-white"
                        : "bg-slate-50/70 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="shrink-0 text-sm">{t.badgeEmoji}</span>
                      <span className="min-w-0">
                        <span className="block truncate leading-tight">{t.labelTh}</span>
                        <span
                          className={`block truncate text-[9.5px] ${
                            isSelected ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          {t.dateRangeLabelTh}
                        </span>
                      </span>
                    </span>
                    {isSelected && <Check className="ml-1 h-3 w-3 shrink-0 text-sky-300" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          data-theme-switcher-btn="true"
          onClick={() => setSwitcherOpen((o) => !o)}
          aria-expanded={switcherOpen}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition hover:scale-[1.03] ${
            isDarkSky
              ? "border-white/25 bg-slate-900/85 text-white hover:bg-slate-800"
              : "border-slate-200/90 bg-white/92 text-slate-900 hover:bg-white"
          }`}
        >
          <Palette className="h-3.5 w-3.5 text-sky-500" />
          <span>
            {activeTheme.badgeEmoji} {activeTheme.labelTh}
          </span>
        </button>
      </div>
    </div>
  );
}
