"use client";

import { useEffect, useState } from "react";
import FestiveParallaxBg from "@/components/FestiveParallaxBg";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { FESTIVE_THEMES, getSeasonalThemeByMonth } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

export default function HomePage() {
  const [themeId, setThemeId] = useState<FestiveThemeId>(() => getSeasonalThemeByMonth());

  useEffect(() => {
    try {
      const paramTheme = new URLSearchParams(window.location.search).get("theme") as FestiveThemeId | null;
      if (paramTheme && FESTIVE_THEMES[paramTheme]) {
        setThemeId(paramTheme);
      }
    } catch {}
  }, []);

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Parallax Pixel-Art Festive Bead Background */}
      <FestiveParallaxBg themeId={themeId} />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/75 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 px-4 py-3 sm:px-6">
          <a href="#tutorial" className="flex items-center gap-2.5">
            <img
              src="/rich-shop-mango.png"
              alt="RICH SHOP Logo"
              width={44}
              height={44}
              className="h-10 w-10 object-contain drop-shadow-2xs sm:h-11 sm:w-11"
            />
            <span className="font-heading text-lg font-bold tracking-wider text-slate-950 sm:text-xl">
              RICH SHOP
            </span>
          </a>
        </div>
      </header>

      <main className="relative z-10 pb-16">
        {/* 6-Step Circular Carousel Ring + Fullscreen 3D Modal */}
        <TutorialCarouselRing />
      </main>
    </div>
  );
}
