"use client";

import { CalendarHeart, Layers, Sparkles, Wand2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import AiDesignerChat from "@/components/AiDesignerChat";
import BeadSpecCalculator from "@/components/BeadSpecCalculator";
import FestiveParallaxBg from "@/components/FestiveParallaxBg";
import ThreePegboardWorkbench from "@/components/ThreePegboardWorkbench";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { DEFAULT_PATTERN, FESTIVE_THEMES } from "@/lib/perlerData";
import type { BeadPattern, FestiveThemeId } from "@/lib/types";

const PATTERN_STORAGE_KEY = "perler3d_pattern_v1";
const THEME_STORAGE_KEY = "perler3d_theme_v1";

export default function HomePage() {
  const [themeId, setThemeId] = useState<FestiveThemeId>("newyear");
  const [pattern, setPattern] = useState<BeadPattern>(DEFAULT_PATTERN);
  const [activeColorId, setActiveColorId] = useState<string>("P79");
  const [exportPngSignal, setExportPngSignal] = useState(0);

  // Client-side persistence via localStorage (Zero Supabase)
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as FestiveThemeId | null;
      if (savedTheme && FESTIVE_THEMES[savedTheme]) {
        setThemeId(savedTheme);
      }
      const savedPattern = localStorage.getItem(PATTERN_STORAGE_KEY);
      if (savedPattern) {
        const parsed = JSON.parse(savedPattern) as BeadPattern;
        if (parsed && Array.isArray(parsed.grid) && parsed.width > 0 && parsed.height > 0) {
          setPattern(parsed);
        }
      }
    } catch {}
  }, []);

  const updateTheme = (nextTheme: FestiveThemeId) => {
    setThemeId(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}
  };

  const handleUpdatePattern = useCallback((next: BeadPattern) => {
    setPattern(next);
    try {
      localStorage.setItem(PATTERN_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const handleApplyFromAI = useCallback(
    (aiPattern: BeadPattern) => {
      handleUpdatePattern(aiPattern);
      const board = document.getElementById("workbench-3d");
      board?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [handleUpdatePattern]
  );

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Parallax Pixel-Art Festive Bead Background */}
      <FestiveParallaxBg themeId={themeId} />

      {/* Top Rainbow Accent Strip */}
      <div
        aria-hidden="true"
        className="relative z-40 h-1.5 w-full bg-gradient-to-r from-yellow-400 via-pink-500 via-50% to-cyan-400"
      />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#tutorial" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 via-amber-400 to-cyan-400 p-0.5 shadow-sm">
              <span className="flex h-full w-full items-center justify-center rounded-[14px] bg-white">
                <span className="h-3 w-3 rounded-full bg-pink-600" />
              </span>
            </span>
            <div>
              <span className="block font-heading text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
                PERLER AI STUDIO 3D
              </span>
              <span className="block text-[10px] font-semibold text-slate-600">
                Candy Craft • Three.js • Client-Side
              </span>
            </div>
          </a>

          <nav aria-label="เมนูหลัก" className="hidden items-center gap-5 text-xs font-bold text-slate-800 md:flex">
            <a href="#tutorial" className="transition hover:text-pink-600">
              ขั้นตอน 3D 6 สเต็ป
            </a>
            <a href="#workbench-3d" className="transition hover:text-cyan-700">
              กระดานเม็ดบีด 3D
            </a>
            <a href="#bead-specs" className="transition hover:text-emerald-700">
              สเปกสี & นับจำนวน
            </a>
          </nav>

          {/* Festive Theme Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="festive-theme-select" className="sr-only">
              เลือกธีมเม็ดบีดตามเทศกาล
            </label>
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-3 py-1.5 shadow-2xs">
              <CalendarHeart className="h-4 w-4 text-pink-600" />
              <select
                id="festive-theme-select"
                value={themeId}
                onChange={(e) => updateTheme(e.target.value as FestiveThemeId)}
                className="cursor-pointer bg-transparent text-xs font-bold text-slate-900 focus:outline-none"
              >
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

      <main className="relative z-10">
        {/* Vibrant Candy Craft Hero Banner */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 text-center sm:px-6 sm:pt-12">
          <div className="candy-shadow rounded-3xl border border-white bg-white/88 px-6 py-8 backdrop-blur-sm sm:px-10 sm:py-10">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1 text-xs font-bold text-cyan-950">
              <Sparkles className="h-3.5 w-3.5 text-cyan-700" />
              Iron-on Perler / Hama Beads • Three.js 3D & AI Designer
            </div>
            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              สตูดิโอออกแบบเม็ดบีดรีดร้อน{" "}
              <span className="bg-gradient-to-r from-pink-600 via-orange-500 to-cyan-600 bg-clip-text text-transparent">
                3 มิติ
              </span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              เรียนรู้ 6 ขั้นตอนทำเม็ดบีดแบบ Carousel 3D ทดลองวางสีและพรีวิวโหมดรีดจริงบนกระดาน Three.js พร้อม AI แชทบอทออกแบบลายและคำนวณเม็ดบีดครบทุกสีในเครื่องเดียว
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#tutorial"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                <Layers className="h-4 w-4 text-yellow-300" />
                ดูขั้นตอน 1–6 แบบ 3D
              </a>
              <a
                href="#workbench-3d"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 to-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                <Wand2 className="h-4 w-4" />
                เล่นกระดานเม็ดบีด 3D
              </a>
            </div>
          </div>
        </section>

        {/* 1. 6-Step Circular Carousel Ring + Fullscreen 3D Modal */}
        <TutorialCarouselRing />

        {/* 2. Interactive 3D Pegboard Workbench */}
        <ThreePegboardWorkbench
          pattern={pattern}
          themeId={themeId}
          activeColorId={activeColorId}
          onSelectColor={setActiveColorId}
          onUpdatePattern={handleUpdatePattern}
          exportPngSignal={exportPngSignal}
        />

        {/* 3. Standard Color Spec & Real-time Counter */}
        <BeadSpecCalculator
          pattern={pattern}
          activeColorId={activeColorId}
          onSelectColor={setActiveColorId}
          onRequestPngExport={() => setExportPngSignal((n) => n + 1)}
        />
      </main>

      <footer className="relative z-10 border-t border-white/80 bg-white/90 py-6 text-center text-xs font-medium text-slate-700 backdrop-blur-xs">
        PERLER AI STUDIO 3D • ทำงานบนเบราว์เซอร์ 100% (LocalStorage + AI API) • ไม่ใช้ Supabase
      </footer>

      {/* 4. Floating AI Chatbot Designer */}
      <AiDesignerChat
        currentPattern={pattern}
        onApplyPatternToBoard={handleApplyFromAI}
      />
    </div>
  );
}
