"use client";

import { useEffect, useState } from "react";
import { FESTIVE_THEMES } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

interface FestiveParallaxBgProps {
  themeId: FestiveThemeId;
}

export default function FestiveParallaxBg({ themeId }: FestiveParallaxBgProps) {
  const theme = FESTIVE_THEMES[themeId];
  const [offset, setOffset] = useState({ x: 0, y: 0, scrollY: 0 });

  useEffect(() => {
    let raf = 0;
    const handleMove = (e: MouseEvent) => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 20;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 20;
        setOffset((prev) => ({ ...prev, x: nx, y: ny }));
        raf = 0;
      });
    };

    const handleScroll = () => {
      setOffset((prev) => ({ ...prev, scrollY: window.scrollY }));
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("scroll", handleScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const slots = [
    { top: "7%", left: "3%", scale: 1.0, factor: 0.7, motifIdx: 0, delay: "0s" },
    { top: "14%", right: "4%", scale: 0.95, factor: -0.8, motifIdx: 1, delay: "1.2s" },
    { top: "48%", left: "2%", scale: 0.85, factor: 0.55, motifIdx: 1, delay: "2.1s" },
    { top: "58%", right: "3%", scale: 1.05, factor: -0.65, motifIdx: 0, delay: "0.7s" },
    { top: "82%", left: "6%", scale: 0.9, factor: 0.45, motifIdx: 0, delay: "1.8s" },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-br ${theme.gradientClass} transition-colors duration-500`}
    >
      {/* Subtle Pegboard Pin Grid Overlay */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.14) 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Festive Parallax Pixel Bead Clusters */}
      {slots.map((slot, idx) => {
        const motif = theme.motifs[slot.motifIdx % theme.motifs.length];
        const tx = offset.x * slot.factor;
        const ty = offset.y * slot.factor - (offset.scrollY * 0.04 * (idx % 2 === 0 ? 1 : -1));
        return (
          <div
            key={`${theme.id}-${idx}`}
            style={{
              top: slot.top,
              left: slot.left,
              right: slot.right,
              transform: `translate3d(${tx}px, ${ty}px, 0) scale(${slot.scale})`,
            }}
            className="absolute hidden opacity-55 transition-transform duration-200 ease-out sm:block"
          >
            <div
              style={{ animationDelay: slot.delay }}
              className="animate-festive-float rounded-2xl border border-white/80 bg-white/45 p-2.5 shadow-sm backdrop-blur-xs"
            >
              <div className="flex flex-col gap-1">
                {motif.matrix.map((row, r) => (
                  <div key={r} className="flex gap-1">
                    {row.map((hex, c) => (
                      <span
                        key={c}
                        className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: hex || "transparent",
                          border: hex ? "1px solid rgba(15,23,42,0.18)" : "none",
                        }}
                      >
                        {hex && <span className="h-1.5 w-1.5 rounded-full bg-white/85" />}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
