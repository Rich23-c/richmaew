"use client";

import FestiveParallaxBg from "@/components/FestiveParallaxBg";
import TutorialCarouselRing from "@/components/TutorialCarouselRing";
import { getSeasonalThemeByMonth } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

export default function HomePage() {
  const themeId: FestiveThemeId = getSeasonalThemeByMonth();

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
        </div>
      </header>

      <main className="relative z-10 pb-16">
        {/* 6-Step Circular Carousel Ring + Fullscreen 3D Modal */}
        <TutorialCarouselRing />
      </main>
    </div>
  );
}
