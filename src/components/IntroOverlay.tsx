"use client";

import { useEffect, useLayoutEffect, useState } from "react";

interface IntroOverlayProps {
  onComplete: () => void;
}

const INTRO_TILES = [
  { id: 1, label: "Heart", kind: "heart" as const },
  { id: 2, label: "Cat", kind: "cat" as const },
  { id: 3, label: "Star", kind: "star" as const },
  { id: 4, label: "Grid", kind: "grid" as const },
  { id: 5, label: "Clover", kind: "clover" as const },
  { id: 6, label: "Ring", kind: "ring" as const },
];

function MiniBeadTileSvg({ kind }: { kind: (typeof INTRO_TILES)[number]["kind"] }) {
  switch (kind) {
    case "heart":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="13" cy="13" r="3" fill="#0a0a0a" />
          <circle cx="23" cy="13" r="3" fill="#0a0a0a" />
          <circle cx="9" cy="18" r="3" fill="#0a0a0a" />
          <circle cx="18" cy="18" r="3" fill="#737373" />
          <circle cx="27" cy="18" r="3" fill="#0a0a0a" />
          <circle cx="13" cy="23" r="3" fill="#0a0a0a" />
          <circle cx="23" cy="23" r="3" fill="#0a0a0a" />
          <circle cx="18" cy="27" r="3" fill="#0a0a0a" />
        </svg>
      );
    case "cat":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="11" cy="10" r="2.6" fill="#0a0a0a" />
          <circle cx="25" cy="10" r="2.6" fill="#0a0a0a" />
          <circle cx="11" cy="16" r="2.6" fill="#0a0a0a" />
          <circle cx="18" cy="16" r="2.6" fill="#d4d4d4" />
          <circle cx="25" cy="16" r="2.6" fill="#0a0a0a" />
          <circle cx="13" cy="22" r="2.6" fill="#525252" />
          <circle cx="18" cy="22" r="2.6" fill="#0a0a0a" />
          <circle cx="23" cy="22" r="2.6" fill="#525252" />
          <circle cx="18" cy="27" r="2.6" fill="#0a0a0a" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="8" r="2.8" fill="#0a0a0a" />
          <circle cx="18" cy="14" r="2.8" fill="#525252" />
          <circle cx="9" cy="18" r="2.8" fill="#0a0a0a" />
          <circle cx="18" cy="18" r="3" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.8" />
          <circle cx="27" cy="18" r="2.8" fill="#0a0a0a" />
          <circle cx="18" cy="22" r="2.8" fill="#525252" />
          <circle cx="18" cy="28" r="2.8" fill="#0a0a0a" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          {[11, 18, 25].map((y, r) =>
            [11, 18, 25].map((x, c) => (
              <circle
                key={`${r}-${c}`}
                cx={x}
                cy={y}
                r="2.6"
                fill={(r + c) % 2 === 0 ? "#0a0a0a" : "#d4d4d4"}
              />
            ))
          )}
        </svg>
      );
    case "clover":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="11" r="3.2" fill="#0a0a0a" />
          <circle cx="11" cy="18" r="3.2" fill="#525252" />
          <circle cx="25" cy="18" r="3.2" fill="#525252" />
          <circle cx="18" cy="25" r="3.2" fill="#0a0a0a" />
          <circle cx="18" cy="18" r="2.2" fill="#ffffff" stroke="#0a0a0a" strokeWidth="1.5" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="9" fill="none" stroke="#0a0a0a" strokeWidth="3.5" />
          <circle cx="18" cy="18" r="3" fill="#0a0a0a" />
        </svg>
      );
  }
}

export default function IntroOverlay({ onComplete }: IntroOverlayProps) {
  const [phase, setPhase] = useState<"orbiting" | "fusing" | "exiting">("orbiting");
  const [activeSeq, setActiveSeq] = useState(1);

  // 1. Lock scrolling synchronously (position: fixed + overflow: hidden + wheel/touch/key blockers)
  useLayoutEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const unlockScroll = () => {
      window.removeEventListener("keydown", blockScrollKeys);
      window.removeEventListener("wheel", blockWheelTouch);
      window.removeEventListener("touchmove", blockWheelTouch);
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      body.style.touchAction = "";
      html.style.overflow = "auto";
      body.style.overflow = "auto";
    };

    const blockScrollKeys = (e: KeyboardEvent) => {
      if (["Space", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home"].includes(e.code)) {
        e.preventDefault();
      }
    };

    const blockWheelTouch = (e: Event) => {
      e.preventDefault();
    };

    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = "0";
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.touchAction = "none";

    window.addEventListener("keydown", blockScrollKeys, { passive: false });
    window.addEventListener("wheel", blockWheelTouch, { passive: false });
    window.addEventListener("touchmove", blockWheelTouch, { passive: false });

    return unlockScroll;
  }, []);

  // 2. Drive sequential bead rotation -> converge/fuse -> fade out -> unlock scroll
  useEffect(() => {
    const seqTimer = window.setInterval(() => {
      setActiveSeq((prev) => (prev < INTRO_TILES.length ? prev + 1 : prev));
    }, 260);

    const fuseTimer = window.setTimeout(() => {
      setPhase("fusing");
    }, 1750);

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, 2250);

    const doneTimer = window.setTimeout(() => {
      const html = document.documentElement;
      const body = document.body;
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      body.style.touchAction = "";
      html.style.overflow = "auto";
      body.style.overflow = "auto";
      window.scrollTo(0, 0);
      onComplete();
    }, 2650);

    return () => {
      window.clearInterval(seqTimer);
      window.clearTimeout(fuseTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="กำลังเปิดเว็บไซต์ PERLER STUDIO"
      data-intro-phase={phase}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 transition-all duration-400 ${
        phase === "exiting" ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex h-[290px] w-[290px] items-center justify-center sm:h-[340px] sm:w-[340px]">
        {/* Circular Progress Stroke */}
        <svg viewBox="0 0 220 220" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
          <circle cx="110" cy="110" r="100" fill="none" stroke="#e5e5e5" strokeWidth="1.5" />
          <circle
            cx="110"
            cy="110"
            r="100"
            fill="none"
            stroke="#0a0a0a"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="animate-intro-ring"
          />
        </svg>

        {/* Rotating Orbital Pattern Group */}
        <div className="animate-intro-orbit pointer-events-none absolute inset-0">
          {INTRO_TILES.map((tile, idx) => {
            const angleDeg = -90 + (360 / INTRO_TILES.length) * idx;
            const angleRad = (angleDeg * Math.PI) / 180;
            const radiusPct = phase === "fusing" || phase === "exiting" ? 0 : 41;
            const leftPct = 50 + radiusPct * Math.cos(angleRad);
            const topPct = 50 + radiusPct * Math.sin(angleRad);

            return (
              <div
                key={tile.id}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  animationDelay: `${idx * 110}ms`,
                }}
                className="animate-intro-node-pop absolute flex h-12 w-12 items-center justify-center rounded-full border border-neutral-950 bg-white shadow-[0_10px_25px_-12px_rgba(0,0,0,0.35)] transition-all duration-500 sm:h-14 sm:w-14"
              >
                <MiniBeadTileSvg kind={tile.kind} />
              </div>
            );
          })}
        </div>

        {/* Center Minimal Emblem (Zero letter "B") */}
        <div
          className={`relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full border border-neutral-200 bg-white text-center shadow-[0_18px_45px_-22px_rgba(0,0,0,0.22)] transition-transform duration-500 sm:h-32 sm:w-32 ${
            phase === "fusing" ? "scale-110 border-neutral-950" : "scale-100"
          }`}
        >
          <span className="animate-intro-core flex h-8 w-8 items-center justify-center rounded-full border-2 border-neutral-950">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-950" />
          </span>
          <span className="mt-2 font-heading text-xs font-bold tracking-widest text-neutral-950">
            PERLER
          </span>
          <span className="mt-0.5 font-mono-code text-[10px] font-semibold text-neutral-500 tabular-nums">
            0{activeSeq} / 0{INTRO_TILES.length}
          </span>
        </div>
      </div>

      <p className="mt-6 font-mono-code text-xs tracking-widest text-neutral-500 uppercase">
        {phase === "orbiting"
          ? "Arranging Monochrome Beads..."
          : phase === "fusing"
          ? "Fusing Pattern Circle..."
          : "Ready"}
      </p>
    </div>
  );
}
