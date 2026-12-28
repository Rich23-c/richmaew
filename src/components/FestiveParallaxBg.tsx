"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { FESTIVE_THEMES } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

interface FestiveParallaxBgProps {
  themeId: FestiveThemeId;
}

interface ParticleConfig {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  opacity: number;
  variant: 0 | 1 | 2;
}

const PARTICLES: ParticleConfig[] = Array.from({ length: 28 }, (_, idx) => {
  const leftPct = ((idx * 37 + 9) % 96) + 2;
  const sizePx = 13 + ((idx * 7) % 16);
  const durationSec = 10 + ((idx * 5) % 10);
  const delaySec = -((idx * 2.1) % 18);
  const swayPx = (idx % 2 === 0 ? 1 : -1) * (14 + ((idx * 9) % 24));
  const opacity = Number((0.42 + ((idx * 11) % 36) / 100).toFixed(2));
  return {
    id: idx,
    leftPct,
    sizePx,
    durationSec,
    delaySec: Number(delaySec.toFixed(1)),
    swayPx,
    opacity,
    variant: (idx % 3) as 0 | 1 | 2,
  };
});

const TWINKLE_SPOTS: ReadonlyArray<{ x: string; y: string; delay: string; size: number }> = [
  { x: "8%", y: "14%", delay: "0s", size: 12 },
  { x: "21%", y: "26%", delay: "1.1s", size: 10 },
  { x: "78%", y: "15%", delay: "0.6s", size: 13 },
  { x: "90%", y: "29%", delay: "1.9s", size: 11 },
  { x: "12%", y: "62%", delay: "2.4s", size: 10 },
  { x: "87%", y: "64%", delay: "1.5s", size: 12 },
];

const THEME_GLOWS: Record<
  FestiveThemeId,
  { topLeft: string; topRight: string; bottomCenter: string }
> = {
  newyear: {
    topLeft: "radial-gradient(circle, rgba(147,197,253,0.52) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.34) 0%, rgba(196,181,253,0.22) 45%, transparent 72%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(186,230,253,0.48) 0%, transparent 70%)",
  },
  cny: {
    topLeft: "radial-gradient(circle, rgba(254,202,202,0.58) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,230,138,0.55) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(253,186,116,0.36) 0%, transparent 70%)",
  },
  songkran: {
    topLeft: "radial-gradient(circle, rgba(125,211,252,0.62) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(103,232,249,0.55) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(56,189,248,0.32) 0%, transparent 70%)",
  },
  loykrathong: {
    topLeft: "radial-gradient(circle, rgba(165,180,252,0.45) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,230,138,0.52) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(251,191,36,0.28) 0%, transparent 70%)",
  },
  valentine: {
    topLeft: "radial-gradient(circle, rgba(251,207,232,0.65) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,164,175,0.45) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(244,114,182,0.25) 0%, transparent 70%)",
  },
  halloween: {
    topLeft: "radial-gradient(circle, rgba(196,181,253,0.55) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,186,116,0.44) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(167,139,250,0.3) 0%, transparent 70%)",
  },
};

const FIREWORK_PALETTES: ReadonlyArray<[string, string, string]> = [
  ["#E11D48", "#FB7185", "#FDE047"], // Ruby Rose + Gold
  ["#0284C7", "#38BDF8", "#FEF08A"], // Sapphire Cyan + Starlight
  ["#D97706", "#F59E0B", "#FEF9C3"], // Imperial Champagne Gold
  ["#7C3AED", "#A855F7", "#F472B6"], // Royal Violet + Pink
  ["#059669", "#34D399", "#FDE047"], // Emerald Mint + Gold
];

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: [string, string, string];
  style: 0 | 1 | 2;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  color: string;
  radius: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  twinklePhase: number;
}

/**
 * Interactive-free, GPU-light 2D Canvas firework show for the New Year backdrop.
 * Launches bursts in the sky zones framing the frosted glass content without darkening the backdrop.
 */
function NewYearFireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const explodeBurst = (
      cx: number,
      cy: number,
      palette: [string, string, string],
      style: 0 | 1 | 2
    ) => {
      const count = style === 1 ? 52 : 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speedBase = style === 1 ? 2.8 + Math.random() * 2.6 : 2.5 + Math.random() * 3.1;
        const speed = i % 3 === 0 ? speedBase * 0.58 : speedBase;
        const color =
          style === 1
            ? i % 3 === 0
              ? "#F59E0B"
              : "#B45309"
            : palette[i % palette.length];
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          radius: style === 1 ? 3.1 : i % 2 === 0 ? 3.3 : 2.4,
          alpha: 1.0,
          decay: style === 1 ? 0.0068 + Math.random() * 0.003 : 0.0085 + Math.random() * 0.004,
          gravity: style === 1 ? 0.056 : 0.036,
          drag: style === 1 ? 0.968 : 0.958,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }

      // Crisp inner ring & golden pistil core
      const innerCount = 26;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = 1.45 + Math.random() * 0.65;
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: style === 2 ? palette[2] : "#F59E0B",
          radius: 2.6,
          alpha: 1.0,
          decay: 0.0105,
          gravity: 0.028,
          drag: 0.955,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const spawnRocket = (preferredZone?: "left" | "right" | "upperLeft" | "upperRight") => {
      const zones = ["left", "right", "upperLeft", "upperRight"] as const;
      const zone = preferredZone ?? zones[Math.floor(Math.random() * zones.length)];
      let startX = width * 0.1;
      let targetY = height * 0.22;

      if (zone === "left") {
        startX = width * (0.04 + Math.random() * 0.09);
        targetY = height * (0.2 + Math.random() * 0.32);
      } else if (zone === "right") {
        startX = width * (0.87 + Math.random() * 0.09);
        targetY = height * (0.2 + Math.random() * 0.32);
      } else if (zone === "upperLeft") {
        startX = width * (0.14 + Math.random() * 0.14);
        targetY = height * (0.12 + Math.random() * 0.12);
      } else {
        startX = width * (0.72 + Math.random() * 0.14);
        targetY = height * (0.12 + Math.random() * 0.12);
      }

      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const style = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      rockets.push({
        x: startX,
        y: height * 0.92,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(10.2 + Math.random() * 2.5),
        targetY,
        palette,
        style,
        trail: [],
      });
    };

    if (reducedMotion) {
      // Static celebratory bursts for reduced-motion accessibility
      ctx.clearRect(0, 0, width, height);
      explodeBurst(width * 0.09, height * 0.25, FIREWORK_PALETTES[0], 2);
      explodeBurst(width * 0.91, height * 0.23, FIREWORK_PALETTES[1], 0);
      for (const s of sparks) {
        for (let step = 0; step < 12; step++) {
          s.px = s.x;
          s.py = s.y;
          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
        }
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.radius;
        ctx.globalAlpha = 0.72;
        ctx.moveTo(s.px - s.vx * 3.5, s.py - s.vy * 3.5);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    // Immediate opening bursts around left/right/upper sky perimeter so fireworks bloom visibly right away
    explodeBurst(width * 0.08, height * 0.26, FIREWORK_PALETTES[0], 2);
    explodeBurst(width * 0.92, height * 0.23, FIREWORK_PALETTES[3], 0);
    explodeBurst(width * 0.22, height * 0.16, FIREWORK_PALETTES[1], 1);
    spawnRocket("upperRight");

    let rafId = 0;
    let lastLaunch = performance.now();

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (reducedMotion) return;

      ctx.clearRect(0, 0, width, height);

      if (now - lastLaunch > 680 && rockets.length < 4 && sparks.length < 360) {
        spawnRocket();
        lastLaunch = now;
      }

      // Draw & advance ascending rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 12) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = r.palette[0];
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 0.75;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = "#D97706";
        ctx.globalAlpha = 0.95;
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -2.2) {
          explodeBurst(r.x, r.y, r.palette, r.style);
          rockets.splice(i, 1);
        }
      }

      // Draw & advance bursting sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.03) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = 0.76 + 0.24 * Math.sin(now * 0.02 + s.twinklePhase);
        const a = Math.max(0, Math.min(1, s.alpha * flicker));

        // Soft outer bloom halo
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.radius * 2.5;
        ctx.lineCap = "round";
        ctx.globalAlpha = a * 0.28;
        ctx.moveTo(s.px - s.vx * 1.4, s.py - s.vy * 1.4);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp vivid spark trail
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.radius;
        ctx.lineCap = "round";
        ctx.globalAlpha = a * 0.96;
        ctx.moveTo(s.px - s.vx * 1.4, s.py - s.vy * 1.4);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Luminous jewel/gold sparkler dot at head
        ctx.beginPath();
        ctx.fillStyle = "#FFFBEB";
        ctx.globalAlpha = a * 0.92;
        ctx.arc(s.x, s.y, s.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(frame);
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    window.addEventListener("resize", resize);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}

function ParticleSvg({ themeId, variant }: { themeId: FestiveThemeId; variant: 0 | 1 | 2 }) {
  switch (themeId) {
    case "newyear":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path
              d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 9.5L7 12L4.5 14.5M19.5 9.5L17 12L19.5 14.5"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1" />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path
              d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7Z"
              fill="#FBBF24"
              stroke="#F59E0B"
              strokeWidth="0.8"
            />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="#FFFFFF" fillOpacity="0.92" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="1.8" fill="#BAE6FD" />
        </svg>
      );

    case "cny":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 24 26" className="h-full w-full" aria-hidden="true">
            <rect x="8" y="3" width="8" height="2" rx="1" fill="#F59E0B" />
            <ellipse cx="12" cy="12" rx="7" ry="6.2" fill="#EF4444" stroke="#DC2626" strokeWidth="0.8" />
            <path d="M12 5.8V18.2M8.8 6.4C7.6 10 7.6 14 8.8 17.6M15.2 6.4C16.4 10 16.4 14 15.2 17.6" stroke="#FDE047" strokeWidth="1" fill="none" />
            <rect x="9" y="18" width="6" height="1.8" rx="0.8" fill="#F59E0B" />
            <path d="M12 19.8V24" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="12"
                cy="7.2"
                rx="2.9"
                ry="4.2"
                fill="#FDA4AF"
                stroke="#FB7185"
                strokeWidth="0.7"
                transform={`rotate(${deg} 12 12)`}
              />
            ))}
            <circle cx="12" cy="12" r="2.4" fill="#FDE047" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="12" r="6.5" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" />
          <rect x="9.6" y="9.6" width="4.8" height="4.8" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.8" />
        </svg>
      );

    case "songkran":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path
              d="M12 2.5C12 2.5 5.5 10.5 5.5 14.8C5.5 18.6 8.4 21.5 12 21.5C15.6 21.5 18.5 18.6 18.5 14.8C18.5 10.5 12 2.5 12 2.5Z"
              fill="#38BDF8"
              fillOpacity="0.84"
              stroke="#0284C7"
              strokeWidth="1.1"
            />
            <ellipse cx="9.6" cy="14" rx="1.4" ry="2.2" fill="#FFFFFF" fillOpacity="0.85" />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="12"
                cy="7"
                rx="2.3"
                ry="4.2"
                fill="#FFFFFF"
                stroke="#7DD3FC"
                strokeWidth="0.9"
                transform={`rotate(${deg} 12 12)`}
              />
            ))}
            <circle cx="12" cy="12" r="2.5" fill="#FDE047" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="11" cy="13" r="4.5" fill="#BAE6FD" fillOpacity="0.7" stroke="#38BDF8" strokeWidth="1" />
          <circle cx="16.5" cy="8.5" r="2.4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="0.9" />
        </svg>
      );

    case "loykrathong":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 24 28" className="h-full w-full" aria-hidden="true">
            <path d="M6 10C6 4.5 18 4.5 18 10L16 21H8L6 10Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.3" />
            <ellipse cx="12" cy="21" rx="4" ry="1.5" fill="#EA580C" />
            <circle cx="12" cy="15.5" r="2.8" fill="#FFFBEB" />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8Z" fill="#FBBF24" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path d="M12 4C15.5 7.5 17 12 12 19C7 12 8.5 7.5 12 4Z" fill="#F9A8D4" stroke="#EC4899" strokeWidth="0.8" />
        </svg>
      );

    case "valentine":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path
              d="M12 20.5C12 20.5 3.5 14.8 3.5 9C3.5 6.2 5.8 4.2 8.5 4.2C10.2 4.2 11.4 5.1 12 6.4C12.6 5.1 13.8 4.2 15.5 4.2C18.2 4.2 20.5 6.2 20.5 9C20.5 14.8 12 20.5 12 20.5Z"
              fill="#EC4899"
            />
            <circle cx="8.2" cy="8.2" r="1.3" fill="#FFFFFF" fillOpacity="0.65" />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path d="M12 4C16 7 18 12 14 17C11 19 8 17 7 13C6 9 9 6 12 4Z" fill="#F9A8D4" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 19C12 19 5 14.2 5 9.4C5 7 6.8 5.2 9.1 5.2C10.5 5.2 11.5 6 12 7C12.5 6 13.5 5.2 14.9 5.2C17.2 5.2 19 7 19 9.4C19 14.2 12 19 12 19Z"
            fill="#FB7185"
          />
        </svg>
      );

    case "halloween":
      if (variant === 0) {
        return (
          <svg viewBox="0 0 28 18" className="h-full w-full" aria-hidden="true">
            <path
              d="M2 10C6 4 10 6 14 10C18 6 22 4 26 10C22 11 18 13 14 15C10 13 6 11 2 10Z"
              fill="#475569"
            />
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <circle cx="12" cy="12" r="5" fill="#F97316" fillOpacity="0.88" />
            <circle cx="12" cy="12" r="2.2" fill="#FEF08A" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path d="M12 2L14 9.8L22 12L14 14.2L12 22L10 14.2L2 12L10 9.8Z" fill="#A855F7" fillOpacity="0.75" />
        </svg>
      );
  }
}

function BottomSeasonalDecor({ themeId }: { themeId: FestiveThemeId }) {
  switch (themeId) {
    case "newyear":
      return (
        <div className="flex w-full items-end justify-between px-2 sm:px-8">
          {/* Left: Frosted Snow Mound, Illuminated Christmas Trees & Gifts */}
          <svg viewBox="0 0 340 135" className="h-28 w-56 sm:h-36 sm:w-80" aria-hidden="true">
            <defs>
              <linearGradient id="nySnowL" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="nyPine" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
            </defs>
            <path d="M0 118 Q85 95 170 116 T340 112 V135 H0 Z" fill="url(#nySnowL)" />
            {/* Main Evergreen Tree with Ornaments & Star */}
            <rect x="64" y="102" width="12" height="24" rx="2" fill="#78350F" />
            <polygon points="70,18 32,70 108,70" fill="url(#nyPine)" />
            <polygon points="70,42 22,106 118,106" fill="#059669" />
            <path d="M46 58 Q70 72 94 58 M34 86 Q70 102 106 86" fill="none" stroke="#FDE047" strokeWidth="2.2" strokeDasharray="3 4" />
            <polygon points="70,6 73,14 81,14 75,19 77,27 70,22 63,27 65,19 59,14 67,14" fill="#FBBF24" />
            <circle cx="52" cy="72" r="3.8" fill="#F43F5E" />
            <circle cx="86" cy="88" r="3.8" fill="#38BDF8" />
            <circle cx="62" cy="94" r="3.5" fill="#FDE047" />
            {/* Smaller frosted pine */}
            <rect x="148" y="108" width="10" height="18" rx="2" fill="#78350F" />
            <polygon points="153,52 126,110 180,110" fill="#10B981" />
            <circle cx="153" cy="50" r="4.5" fill="#FDE047" />
            {/* Wrapped Festive Gifts */}
            <rect x="200" y="90" width="38" height="36" rx="5" fill="#E11D48" />
            <rect x="216" y="90" width="6" height="36" fill="#FDE047" />
            <rect x="200" y="104" width="38" height="6" fill="#FDE047" />
            <path d="M214 90 Q207 81 219 88 Q231 81 224 90" fill="none" stroke="#FDE047" strokeWidth="2.5" />
            <rect x="246" y="98" width="30" height="28" rx="4" fill="#0284C7" />
            <rect x="258" y="98" width="6" height="28" fill="#FFFFFF" />
          </svg>

          {/* Right: Gifts + Frosted Snowman & Pine */}
          <svg viewBox="0 0 340 135" className="h-28 w-56 sm:h-36 sm:w-80" aria-hidden="true">
            <path d="M0 112 Q95 96 185 114 T340 118 V135 H0 Z" fill="url(#nySnowL)" />
            {/* Snowman */}
            <circle cx="96" cy="108" r="19" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.8" />
            <circle cx="96" cy="78" r="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.8" />
            <rect x="85" y="91" width="22" height="5.5" rx="2.5" fill="#E11D48" />
            <rect x="100" y="93" width="5" height="14" rx="2" fill="#E11D48" transform="rotate(-12 100 93)" />
            <circle cx="91" cy="76" r="1.8" fill="#0F172A" />
            <circle cx="101" cy="76" r="1.8" fill="#0F172A" />
            <polygon points="96,79 107,81 96,83" fill="#F97316" />
            {/* Tree & Gifts */}
            <rect x="148" y="96" width="34" height="32" rx="5" fill="#F59E0B" />
            <rect x="162" y="96" width="6" height="32" fill="#FFFFFF" />
            <rect x="148" y="109" width="34" height="5.5" fill="#FFFFFF" />
            <rect x="248" y="104" width="12" height="22" rx="2" fill="#78350F" />
            <polygon points="254,24 214,106 294,106" fill="#059669" />
            <circle cx="254" cy="21" r="5.5" fill="#FDE047" />
            <circle cx="240" cy="74" r="3.6" fill="#F43F5E" />
            <circle cx="268" cy="88" r="3.6" fill="#FDE047" />
          </svg>
        </div>
      );

    case "cny":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 280 120" className="h-24 w-48 sm:h-32 sm:w-68" aria-hidden="true">
            <path d="M0 104 Q70 90 140 106 T280 104 V120 H0 Z" fill="#FED7AA" fillOpacity="0.65" />
            {/* Swaying Palace Red Lantern */}
            <g className="seasonal-lantern-sway">
              <line x1="58" y1="6" x2="58" y2="28" stroke="#D97706" strokeWidth="2.5" />
              <rect x="44" y="28" width="28" height="6" rx="2" fill="#F59E0B" />
              <ellipse cx="58" cy="56" rx="30" ry="24" fill="#DC2626" />
              <path d="M58 32V80M44 34C36 48 36 64 44 78M72 34C80 48 80 64 72 78" stroke="#FDE047" strokeWidth="1.4" fill="none" />
              <rect x="46" y="79" width="24" height="5.5" rx="2" fill="#F59E0B" />
              <path d="M52 84.5V106M58 84.5V110M64 84.5V106" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Plum Blossom Branch & Gold Ingot */}
            <path d="M110 112 Q145 78 195 72" stroke="#78350F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <circle cx="152" cy="84" r="6" fill="#FDA4AF" />
            <circle cx="178" cy="74" r="7" fill="#FB7185" />
            <circle cx="178" cy="74" r="2.2" fill="#FDE047" />
            <path d="M196 100 C204 82 246 82 254 100 L264 114 H186 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
          </svg>
          <svg viewBox="0 0 280 120" className="h-24 w-48 sm:h-32 sm:w-68" aria-hidden="true">
            <path d="M0 104 Q70 90 140 106 T280 104 V120 H0 Z" fill="#FED7AA" fillOpacity="0.65" />
            <path d="M24 100 C32 82 74 82 82 100 L92 114 H14 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
            <g className="seasonal-lantern-sway">
              <line x1="218" y1="6" x2="218" y2="28" stroke="#D97706" strokeWidth="2.5" />
              <rect x="204" y="28" width="28" height="6" rx="2" fill="#F59E0B" />
              <ellipse cx="218" cy="56" rx="30" ry="24" fill="#DC2626" />
              <path d="M218 32V80M204 34C196 48 196 64 204 78M232 34C240 48 240 64 232 78" stroke="#FDE047" strokeWidth="1.4" fill="none" />
              <rect x="206" y="79" width="24" height="5.5" rx="2" fill="#F59E0B" />
              <path d="M212 84.5V106M218 84.5V110M224 84.5V106" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      );

    case "songkran":
      return (
        <div className="flex w-full items-end justify-between px-2 sm:px-8">
          <svg viewBox="0 0 300 115" className="h-24 w-52 sm:h-30 sm:w-72" aria-hidden="true">
            <g className="seasonal-wave-drift">
              <path d="M0 94 Q45 76 90 94 T180 94 T270 94 T360 94 V115 H0 Z" fill="#7DD3FC" fillOpacity="0.65" />
              <path d="M0 102 Q50 86 100 102 T200 102 T300 102 V115 H0 Z" fill="#38BDF8" fillOpacity="0.7" />
            </g>
            {/* Silver Thai Khun Water Bowl & Splash */}
            <path d="M74 84 C74 106 138 106 138 84 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
            <ellipse cx="106" cy="84" rx="32" ry="7" fill="#BAE6FD" stroke="#64748B" strokeWidth="1.6" />
            <path d="M88 76 Q74 54 64 46 M106 72 Q108 42 120 34 M126 76 Q142 54 152 48" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="62" cy="42" r="4" fill="#38BDF8" />
            <circle cx="122" cy="30" r="5" fill="#06B6D4" />
            <circle cx="155" cy="44" r="3.8" fill="#7DD3FC" />
          </svg>
          <svg viewBox="0 0 300 115" className="h-24 w-52 sm:h-30 sm:w-72" aria-hidden="true">
            <g className="seasonal-wave-drift">
              <path d="M0 94 Q45 76 90 94 T180 94 T270 94 T360 94 V115 H0 Z" fill="#7DD3FC" fillOpacity="0.65" />
              <path d="M0 102 Q50 86 100 102 T200 102 T300 102 V115 H0 Z" fill="#38BDF8" fillOpacity="0.7" />
            </g>
            {/* Thai Jasmine Phuang Malai Garland */}
            <circle cx="204" cy="76" r="22" fill="none" stroke="#FFFFFF" strokeWidth="11" />
            <circle cx="204" cy="76" r="22" fill="none" stroke="#34D399" strokeWidth="3.5" strokeDasharray="6 8" />
            <circle cx="204" cy="98" r="7" fill="#EC4899" />
            <circle cx="195" cy="105" r="4.5" fill="#FDE047" />
            <circle cx="213" cy="105" r="4.5" fill="#FDE047" />
          </svg>
        </div>
      );

    case "loykrathong":
      return (
        <div className="flex w-full items-end justify-between px-2 sm:px-8">
          <svg viewBox="0 0 300 120" className="h-24 w-52 sm:h-32 sm:w-72" aria-hidden="true">
            <path d="M0 98 Q50 84 100 98 T200 98 T300 98 V120 H0 Z" fill="#93C5FD" fillOpacity="0.62" />
            <g className="seasonal-bottom-bob">
              <ellipse cx="110" cy="92" rx="40" ry="11" fill="#059669" />
              <path d="M78 88 L92 68 L110 82 L128 68 L142 88 Z" fill="#F472B6" />
              <path d="M88 88 L100 72 L110 84 L120 72 L132 88 Z" fill="#F9A8D4" />
              <rect x="108" y="56" width="4.5" height="24" fill="#FEF08A" />
              <ellipse cx="110" cy="51" rx="4.5" ry="7.5" fill="#F59E0B" />
            </g>
          </svg>
          <svg viewBox="0 0 300 120" className="h-24 w-52 sm:h-32 sm:w-72" aria-hidden="true">
            {/* Glowing Full Moon & Moonlit River Ripple */}
            <circle cx="235" cy="36" r="24" fill="#FEF9C3" fillOpacity="0.92" />
            <path d="M0 98 Q50 84 100 98 T200 98 T300 98 V120 H0 Z" fill="#93C5FD" fillOpacity="0.62" />
            <g className="seasonal-bottom-bob">
              <ellipse cx="164" cy="94" rx="36" ry="10" fill="#10B981" />
              <path d="M136 90 L148 72 L164 84 L180 72 L192 90 Z" fill="#FB7185" />
              <rect x="162" y="60" width="4" height="22" fill="#FEF08A" />
              <ellipse cx="164" cy="55" rx="4" ry="7" fill="#F59E0B" />
            </g>
          </svg>
        </div>
      );

    case "valentine":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 240 110" className="h-22 w-44 sm:h-28 sm:w-60" aria-hidden="true">
            <path d="M0 98 Q60 80 120 98 T240 98 V110 H0 Z" fill="#FBCFE8" fillOpacity="0.7" />
            <path d="M58 92 C58 92 22 68 22 46 C22 33 33 24 44 24 C52 24 56 30 58 35 C60 30 64 24 72 24 C83 24 94 33 94 46 C94 68 58 92 58 92 Z" fill="#EC4899" />
            <rect x="116" y="60" width="56" height="40" rx="6" fill="#FFFFFF" stroke="#F472B6" strokeWidth="2" />
            <path d="M116 62 L144 84 L172 62" fill="none" stroke="#F472B6" strokeWidth="2" />
            <circle cx="144" cy="83" r="5" fill="#E11D48" />
          </svg>
          <svg viewBox="0 0 240 110" className="h-22 w-44 sm:h-28 sm:w-60" aria-hidden="true">
            <path d="M0 98 Q60 80 120 98 T240 98 V110 H0 Z" fill="#FBCFE8" fillOpacity="0.7" />
            <path d="M178 92 C178 92 142 68 142 46 C142 33 153 24 164 24 C172 24 176 30 178 35 C180 30 184 24 192 24 C203 24 214 33 214 46 C214 68 178 92 178 92 Z" fill="#FB7185" />
            <rect x="82" y="68" width="42" height="34" rx="5" fill="#F472B6" />
            <rect x="100" y="68" width="6" height="34" fill="#FFFFFF" />
          </svg>
        </div>
      );

    case "halloween":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 240 115" className="h-24 w-44 sm:h-28 sm:w-60" aria-hidden="true">
            <path d="M0 98 Q60 84 120 98 T240 98 V115 H0 Z" fill="#C4B5FD" fillOpacity="0.58" />
            <rect x="52" y="42" width="8" height="14" rx="2" fill="#16A34A" />
            <ellipse cx="56" cy="76" rx="30" ry="23" fill="#F97316" />
            <polygon points="43,70 50,63 53,72" fill="#FEF08A" />
            <polygon points="69,70 62,63 59,72" fill="#FEF08A" />
            <path d="M44 82 Q56 90 68 82" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="122" cy="86" rx="20" ry="15" fill="#FB923C" />
          </svg>
          <svg viewBox="0 0 240 115" className="h-24 w-44 sm:h-28 sm:w-60" aria-hidden="true">
            <path d="M180 28 A18 18 0 1 1 162 46 A14 14 0 1 0 180 28 Z" fill="#FDE047" />
            <path d="M0 98 Q60 84 120 98 T240 98 V115 H0 Z" fill="#C4B5FD" fillOpacity="0.58" />
            <path d="M120 96 V56 C120 40 158 40 158 56 V96 L148 88 L139 96 L129 88 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="133" cy="60" r="3" fill="#0F172A" />
            <circle cx="145" cy="60" r="3" fill="#0F172A" />
          </svg>
        </div>
      );
  }
}

export default function FestiveParallaxBg({ themeId }: FestiveParallaxBgProps) {
  const theme = FESTIVE_THEMES[themeId];
  const glows = THEME_GLOWS[themeId];
  const isRisingTheme = themeId === "loykrathong" || themeId === "valentine";

  return (
    <div
      aria-hidden="true"
      data-seasonal-theme={themeId}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
      }}
      className={`overflow-hidden bg-gradient-to-br ${theme.gradientClass} transition-colors duration-700`}
    >
      {/* Multi-Tone Seasonal Aurora & Ambient Bokeh Orbs */}
      <div
        className="absolute -top-24 -left-24 h-[440px] w-[440px] rounded-full blur-3xl"
        style={{ background: glows.topLeft }}
      />
      <div
        className="absolute top-1/4 -right-24 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ background: glows.topRight }}
      />
      <div
        className="absolute inset-x-0 -bottom-16 mx-auto h-56 max-w-4xl rounded-full blur-3xl"
        style={{ background: glows.bottomCenter }}
      />

      {/* Twinkling Starlight Accents */}
      <div className="absolute inset-0">
        {TWINKLE_SPOTS.map((spot, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            style={{
              left: spot.x,
              top: spot.y,
              width: `${spot.size}px`,
              height: `${spot.size}px`,
              animationDelay: spot.delay,
            }}
            className="seasonal-twinkle absolute"
          >
            <path
              d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8Z"
              fill={theme.accentHexes[idx % theme.accentHexes.length]}
            />
          </svg>
        ))}
      </div>

      {/* New Year Live Canvas Fireworks Show */}
      {themeId === "newyear" && <NewYearFireworksCanvas />}

      {/* Gentle Falling or Rising GPU-Accelerated Seasonal Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {PARTICLES.map((p) => {
          const particleStyle = {
            left: `${p.leftPct}%`,
            width: `${p.sizePx}px`,
            height: `${p.sizePx}px`,
            animationDuration: `${p.durationSec}s`,
            animationDelay: `${p.delaySec}s`,
            "--sway-x": `${p.swayPx}px`,
            "--p-opacity": p.opacity,
          } as CSSProperties;

          return (
            <span
              key={`${themeId}-${p.id}`}
              style={particleStyle}
              className={`absolute top-0 block ${
                isRisingTheme ? "seasonal-particle-rise" : "seasonal-particle-fall"
              }`}
            >
              <ParticleSvg themeId={themeId} variant={p.variant} />
            </span>
          );
        })}
      </div>

      {/* Bottom-Edge Scenic Horizon Decor */}
      <div className="absolute inset-x-0 bottom-0 opacity-65">
        <BottomSeasonalDecor themeId={themeId} />
      </div>
    </div>
  );
}
