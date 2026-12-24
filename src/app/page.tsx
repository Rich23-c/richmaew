"use client";

import { CalendarHeart, Layers, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import FestiveParallaxBg from "@/components/FestiveParallaxBg";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { FESTIVE_THEMES, getSeasonalThemeByMonth } from "@/lib/perlerData";
import type { FestiveThemeId, SeasonalThemeSelection } from "@/lib/types";

const THEME_STORAGE_KEY = "perler3d_theme_v2";

export default function HomePage() {
  const autoThemeId = getSeasonalThemeByMonth();
  const [themeSelection, setThemeSelection] = useState<SeasonalThemeSelection>("auto");
  const themeId: FestiveThemeId = themeSelection === "auto" ? autoThemeId : themeSelection;

  // Client-side persistence via localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as SeasonalThemeSelection | null;
      if (savedTheme === "auto" || (savedTheme && FESTIVE_THEMES[savedTheme])) {
        setThemeSelection(savedTheme);
      }
    } catch {}
  }, []);

  const updateTheme = (nextTheme: SeasonalThemeSelection) => {
    setThemeSelection(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}
  };

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Parallax Pixel-Art Festive Bead Background */}
      <FestiveParallaxBg themeId={themeId} />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/75 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#tutorial" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 via-amber-400 to-cyan-400 p-0.5 shadow-sm">
              <span className="flex h-full w-full items-center justify-center rounded-[14px] bg-white">
                <span className="h-3 w-3 rounded-full bg-pink-600" />
              </span>
            </span>
            <div>
              <span className="block font-heading text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
                PERLER 3D STUDIO
              </span>
              <span className="block text-[10px] font-semibold text-slate-600">
                Candy Craft • Three.js • 100% Offline-Ready
              </span>
            </div>
          </a>

          <nav aria-label="เมนูหลัก" className="hidden items-center gap-5 text-xs font-bold text-slate-800 md:flex">
            <a href="#tutorial" className="transition hover:text-pink-600">
              ขั้นตอน 3D 6 สเต็ป
            </a>
          </nav>

          {/* Festive Theme Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="festive-theme-select" className="sr-only">
              เลือกธีมเม็ดบีดตามเทศกาล
            </label>
            <div className="flex items-center gap-1.5 rounded-2xl border border-sky-200/80 bg-white/80 px-3 py-1.5 shadow-2xs backdrop-blur-md">
              <CalendarHeart className="h-4 w-4 text-sky-600" />
              <select
                id="festive-theme-select"
                value={themeSelection}
                onChange={(e) => updateTheme(e.target.value as SeasonalThemeSelection)}
                className="cursor-pointer bg-transparent text-xs font-bold text-slate-900 focus:outline-none"
              >
                <option value="auto">
                  ✨ อัตโนมัติ ({FESTIVE_THEMES[autoThemeId].labelTh})
                </option>
                {Object.values(FESTIVE_THEMES).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.badgeEmoji} ธีม: {t.labelTh}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 pb-16">
        {/* Minimal Glassmorphism Hero Banner */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 text-center sm:px-6 sm:pt-12">
          <div className="glass-card rounded-3xl px-6 py-8 sm:px-10 sm:py-10">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1 text-xs font-bold text-cyan-950">
              <Sparkles className="h-3.5 w-3.5 text-cyan-700" />
              Iron-on Perler / Hama Beads • Three.js 3D Guide
            </div>
            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              สตูดิโอเม็ดบีดรีดร้อน{" "}
              <span className="bg-gradient-to-r from-pink-600 via-orange-500 to-cyan-600 bg-clip-text text-transparent">
                3 มิติ
              </span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              เรียนรู้การทำเม็ดบีดรีดร้อนทั้ง 6 ขั้นตอนแบบการ์ดโค้ง 3 มิติ คลิกเพื่อหมุนชมโมเดล 3D และอ่านวิธีทำละเอียดเต็มหน้าจอ
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#tutorial"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                <Layers className="h-4 w-4 text-yellow-300" />
                ดูขั้นตอน 1–6 แบบ 3D
              </a>
            </div>
          </div>
        </section>

        {/* 6-Step Circular Carousel Ring + Fullscreen 3D Modal */}
        <TutorialCarouselRing />
      </main>
    </div>
  );
}
