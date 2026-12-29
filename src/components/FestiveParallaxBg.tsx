"use client";

import { useEffect, useRef } from "react";
import { FESTIVE_THEMES } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

interface FestiveParallaxBgProps {
  themeId: FestiveThemeId;
}

const THEME_GLOWS: Record<
  FestiveThemeId,
  { topLeft: string; topRight: string; bottomCenter: string }
> = {
  newyear: {
    topLeft: "radial-gradient(circle, rgba(99,102,241,0.34) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(244,63,94,0.24) 0%, rgba(251,191,36,0.16) 45%, transparent 72%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(251,191,36,0.24) 0%, transparent 70%)",
  },
  christmas: {
    topLeft: "radial-gradient(circle, rgba(147,197,253,0.52) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.34) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(255,255,255,0.68) 0%, transparent 72%)",
  },
  cny: {
    topLeft: "radial-gradient(circle, rgba(252,165,165,0.52) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.52) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(251,146,60,0.3) 0%, transparent 72%)",
  },
  valentine: {
    topLeft: "radial-gradient(circle, rgba(251,207,232,0.72) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,164,175,0.55) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(244,114,182,0.28) 0%, transparent 70%)",
  },
  songkran: {
    topLeft: "radial-gradient(circle, rgba(125,211,252,0.62) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.38) 0%, rgba(103,232,249,0.44) 50%, transparent 72%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(56,189,248,0.34) 0%, transparent 72%)",
  },
  halloween: {
    topLeft: "radial-gradient(circle, rgba(147,51,234,0.34) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(251,146,60,0.28) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(249,115,22,0.26) 0%, transparent 72%)",
  },
  loykrathong: {
    topLeft: "radial-gradient(circle, rgba(56,189,248,0.24) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,230,138,0.34) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(251,191,36,0.28) 0%, transparent 70%)",
  },
  default: {
    topLeft: "radial-gradient(circle, rgba(253,230,138,0.48) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(167,243,208,0.48) 0%, transparent 70%)",
    bottomCenter: "radial-gradient(ellipse at center, rgba(186,230,253,0.45) 0%, transparent 72%)",
  },
};

const FIREWORK_PALETTES: ReadonlyArray<[string, string, string]> = [
  ["#FBBF24", "#FEF08A", "#FFFFFF"], // Champagne Gold
  ["#FB7185", "#F43F5E", "#FDE047"], // Ruby Rose & Gold
  ["#38BDF8", "#7DD3FC", "#FEF9C3"], // Electric Cyan & Starlight
  ["#C084FC", "#E879F9", "#FDE047"], // Royal Violet & Spark
  ["#34D399", "#6EE7B7", "#FEF08A"], // Emerald Mint & Gold
];

interface StarDot {
  nx: number; // normalized 0..1 across viewport width
  ny: number; // normalized 0..1 across upper sky height
  r: number;
  phase: number;
  speed: number;
}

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

interface AmbientItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  depth: number;
  kind: number;
  color: string;
  alpha: number;
}

interface WaterRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

function createGlowSprite(
  innerColor: string,
  midColor: string,
  outerColor: string,
  size = 64
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  if (gctx) {
    const half = size / 2;
    const g = gctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, outerColor);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
  }
  return c;
}

/**
 * Unified 60fps DPR-capped HTML5 Canvas Engine powering bespoke particle & light physics
 * for all 8 seasonal themes with pre-rendered glow sprites, normalized stars,
 * mobile particle budgeting, true RAF pause/resume, and prefers-reduced-motion compliance.
 */
function SeasonalCanvasEngine({ themeId }: { themeId: FestiveThemeId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let isHidden = document.hidden;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvasSize();

    // Pre-rendered reusable glow sprites (eliminates per-frame createRadialGradient allocations)
    const goldGlow = createGlowSprite("rgba(254,240,138,0.95)", "rgba(249,115,22,0.36)", "rgba(249,115,22,0)", 64);
    const cyanGlow = createGlowSprite("rgba(186,230,253,0.95)", "rgba(56,189,248,0.34)", "rgba(56,189,248,0)", 64);
    const snowGlow = createGlowSprite("rgba(255,255,255,0.96)", "rgba(224,242,254,0.45)", "rgba(186,230,253,0)", 48);
    const roseGlow = createGlowSprite("rgba(251,207,232,0.85)", "rgba(244,114,182,0.28)", "rgba(244,114,182,0)", 64);
    const violetFog = createGlowSprite("rgba(192,132,252,0.28)", "rgba(147,51,234,0.12)", "rgba(147,51,234,0)", 128);
    const orangeGlow = createGlowSprite("rgba(254,240,138,0.95)", "rgba(249,115,22,0.45)", "rgba(249,115,22,0)", 64);

    // Normalized starfield (stays evenly distributed across any viewport resize)
    const starCount = width < 640 ? 44 : 74;
    const stars: StarDot[] = Array.from({ length: starCount }, () => ({
      nx: Math.random(),
      ny: Math.random(),
      r: 0.7 + Math.random() * 1.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.03,
    }));

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const items: AmbientItem[] = [];
    const ripples: WaterRipple[] = [];

    const drawSnowflake = (x: number, y: number, r: number, rot: number, alpha: number, crisp: boolean) => {
      if (!crisp) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(snowGlow, x - r, y - r, r * 2, r * 2);
        return;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(1.15, r * 0.14);
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.25, -r * 0.78);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.25, -r * 0.78);
        ctx.stroke();
      }
      ctx.fillStyle = "#BAE6FD";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawHeart = (x: number, y: number, s: number, rot: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha * 0.55;
      ctx.drawImage(roseGlow, x - s * 1.4, y - s * 1.1, s * 2.8, s * 2.8);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s * 0.55, -s * 0.25, -s, s * 0.25, 0, s);
      ctx.bezierCurveTo(s, s * 0.25, s * 0.55, -s * 0.25, 0, s * 0.3);
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (x: number, y: number, s: number, rot: number, flip: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(flip)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.4, s * 0.65, s * 0.7, 0, s);
      ctx.bezierCurveTo(-s * 0.65, s * 0.7, -s * 0.85, -s * 0.4, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const drawFlower = (
      x: number,
      y: number,
      s: number,
      rot: number,
      petalColor: string,
      centerColor: string,
      alpha: number,
      outlineColor?: string
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = petalColor;
      if (outlineColor) {
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 0.9;
      }
      for (let i = 0; i < 5; i++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.52, s * 0.34, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (outlineColor) ctx.stroke();
      }
      ctx.fillStyle = centerColor;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawLeaf = (x: number, y: number, s: number, rot: number, flip: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(flip)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.85, 0, 0, s);
      ctx.quadraticCurveTo(-s * 0.85, 0, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.48)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(0, s * 0.85);
      ctx.stroke();
      ctx.restore();
    };

    const drawWaterDrop = (x: number, y: number, s: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#0EA5E9";
      ctx.strokeStyle = "rgba(2, 132, 199, 0.55)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.bezierCurveTo(s * 0.8, -s * 0.1, s * 0.82, s * 0.85, 0, s);
      ctx.bezierCurveTo(-s * 0.82, s * 0.85, -s * 0.8, -s * 0.1, 0, -s * 1.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, s * 0.12, s * 0.17, s * 0.32, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawKhomLoi = (x: number, y: number, s: number, sway: number, flicker: number, alpha: number) => {
      // Pre-rendered warm radial lantern halo
      const haloSize = s * 4.4;
      ctx.globalAlpha = 0.6 * alpha * flicker;
      ctx.drawImage(goldGlow, x - haloSize / 2, y - haloSize / 2, haloSize, haloSize);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway * 0.08);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FDE68A";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = Math.max(0.9, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, -s * 0.4);
      ctx.quadraticCurveTo(0, -s * 1.18, s * 0.62, -s * 0.4);
      ctx.lineTo(s * 0.42, s * 0.72);
      ctx.lineTo(-s * 0.42, s * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, s * 0.44, s * 0.24 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawBat = (x: number, y: number, s: number, flapPhase: number, alpha: number) => {
      const wingY = Math.sin(flapPhase) * s * 0.55;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      // Moonlit twilight rim stroke makes bats clearly readable against deep midnight violet sky
      ctx.fillStyle = "#1E1038";
      ctx.strokeStyle = "rgba(192, 132, 252, 0.58)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 0.6, -s * 0.6 + wingY, -s * 1.35, wingY * 0.8);
      ctx.quadraticCurveTo(-s * 0.7, s * 0.25, -s * 0.25, s * 0.35);
      ctx.lineTo(0, s * 0.22);
      ctx.lineTo(s * 0.25, s * 0.35);
      ctx.quadraticCurveTo(s * 0.7, s * 0.25, s * 1.35, wingY * 0.8);
      ctx.quadraticCurveTo(s * 0.6, -s * 0.6 + wingY, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // Fireworks detonation strictly outside the central heading text band (x: 0.18..0.82 when y < 185px)
    const explodeBurst = (
      cx: number,
      cy: number,
      palette: [string, string, string],
      style: 0 | 1 | 2
    ) => {
      const isCompact = width < 640;
      const count = isCompact ? (style === 1 ? 34 : 42) : style === 1 ? 56 : 68;
      const speedMul = isCompact ? 0.68 : 1;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speedBase = (style === 1 ? 2.5 + Math.random() * 2.5 : 2.2 + Math.random() * 3.1) * speedMul;
        const speed = i % 3 === 0 ? speedBase * 0.58 : speedBase;
        const color =
          style === 1
            ? i % 3 === 0
              ? "#FEF08A"
              : "#F59E0B"
            : palette[i % palette.length];
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          radius: style === 1 ? 2.4 : i % 2 === 0 ? 2.7 : 1.95,
          alpha: 1,
          decay: style === 1 ? 0.0072 + Math.random() * 0.003 : 0.009 + Math.random() * 0.004,
          gravity: style === 1 ? 0.05 : 0.033,
          drag: style === 1 ? 0.968 : 0.958,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }

      const innerCount = isCompact ? 16 : 24;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = (1.25 + Math.random() * 0.65) * speedMul;
        sparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[2],
          radius: 2.1,
          alpha: 1,
          decay: 0.0115,
          gravity: 0.025,
          drag: 0.954,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const spawnRocket = (preferredZone?: "leftHigh" | "leftMid" | "rightHigh" | "rightMid") => {
      const isCompact = width < 768;
      const zones = ["leftHigh", "leftMid", "rightHigh", "rightMid"] as const;
      const zone = preferredZone ?? zones[Math.floor(Math.random() * zones.length)];

      // Always frame left/right open sky margins cleanly outside the central h2 heading!
      let startX = width * 0.08;
      let targetY = height * 0.28;

      if (zone === "leftHigh") {
        startX = width * (isCompact ? 0.06 + Math.random() * 0.07 : 0.05 + Math.random() * 0.09);
        targetY = isCompact ? height * (0.24 + Math.random() * 0.12) : height * (0.14 + Math.random() * 0.14);
      } else if (zone === "leftMid") {
        startX = width * (0.04 + Math.random() * 0.08);
        targetY = height * (0.34 + Math.random() * 0.18);
      } else if (zone === "rightHigh") {
        startX = width * (isCompact ? 0.87 + Math.random() * 0.07 : 0.86 + Math.random() * 0.09);
        targetY = isCompact ? height * (0.24 + Math.random() * 0.12) : height * (0.14 + Math.random() * 0.14);
      } else {
        startX = width * (0.88 + Math.random() * 0.08);
        targetY = height * (0.34 + Math.random() * 0.18);
      }

      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const style = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      rockets.push({
        x: startX,
        y: height * 0.92,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -(10.2 + Math.random() * 2.4),
        targetY,
        palette,
        style,
        trail: [],
      });
    };

    const seedThemeItems = () => {
      items.length = 0;
      ripples.length = 0;
      const budget = width < 640 ? 0.6 : 1;

      if (themeId === "newyear") {
        const bokehCount = Math.round(26 * budget);
        for (let i = 0; i < bokehCount; i++) {
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -(0.3 + Math.random() * 0.45),
            size: 3 + Math.random() * 5,
            rot: 0,
            rotSpeed: 0,
            swayAmp: 0.35,
            swaySpeed: 0.015,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: i % 2,
            color: i % 2 === 0 ? "#FDE047" : "#38BDF8",
            alpha: 0.3 + Math.random() * 0.35,
          });
        }
        // Opening shells strictly in left/right sky curtains (never behind center heading)
        const isCompact = width < 768;
        explodeBurst(width * 0.08, height * (isCompact ? 0.28 : 0.22), FIREWORK_PALETTES[1], 2);
        explodeBurst(width * 0.92, height * (isCompact ? 0.26 : 0.2), FIREWORK_PALETTES[0], 1);
        explodeBurst(width * 0.11, height * 0.42, FIREWORK_PALETTES[2], 0);
        explodeBurst(width * 0.89, height * 0.4, FIREWORK_PALETTES[3], 2);
      } else if (themeId === "christmas") {
        const count = Math.round(60 * budget);
        for (let i = 0; i < count; i++) {
          const depth = i % 3;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0.18 + depth * 0.16,
            vy: 0.45 + depth * 0.5 + Math.random() * 0.32,
            size: depth === 0 ? 3.5 + Math.random() * 2.5 : depth === 1 ? 6.5 + Math.random() * 3.5 : 10 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.02,
            swayAmp: 0.4 + depth * 0.32,
            swaySpeed: 0.014 + Math.random() * 0.014,
            phase: Math.random() * Math.PI * 2,
            depth,
            kind: depth === 2 ? 1 : 0,
            color: "#FFFFFF",
            alpha: depth === 0 ? 0.52 : depth === 1 ? 0.74 : 0.94,
          });
        }
      } else if (themeId === "cny") {
        const count = Math.round(42 * budget);
        for (let i = 0; i < count; i++) {
          const isEmber = i % 2 === 0;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: isEmber ? (Math.random() - 0.5) * 0.28 : 0.45 + Math.random() * 0.5,
            vy: isEmber ? -(0.34 + Math.random() * 0.5) : 0.52 + Math.random() * 0.55,
            size: isEmber ? 3 + Math.random() * 4 : 6.5 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            swayAmp: 0.62,
            swaySpeed: 0.02,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: isEmber ? 0 : i % 4 === 1 ? 1 : 2,
            color: isEmber ? "#F59E0B" : i % 3 === 0 ? "#F43F5E" : "#FB7185",
            alpha: isEmber ? 0.62 : 0.82,
          });
        }
      } else if (themeId === "valentine") {
        const count = Math.round(44 * budget);
        for (let i = 0; i < count; i++) {
          const isBokeh = i % 3 === 0;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: isBokeh ? (Math.random() - 0.5) * 0.22 : 0.35 + Math.random() * 0.5,
            vy: isBokeh ? -(0.32 + Math.random() * 0.42) : 0.48 + Math.random() * 0.6,
            size: isBokeh ? 9 + Math.random() * 9 : 6.5 + Math.random() * 5.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.035,
            swayAmp: 0.72,
            swaySpeed: 0.022,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: isBokeh ? 0 : 1,
            color: i % 3 === 0 ? "#EC4899" : i % 3 === 1 ? "#FB7185" : "#F472B6",
            alpha: isBokeh ? 0.42 : 0.78,
          });
        }
      } else if (themeId === "songkran") {
        const count = Math.round(46 * budget);
        for (let i = 0; i < count; i++) {
          const kind = i % 3; // 0 = water drop, 1 = outlined jasmine, 2 = dok koon yellow blossom
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: kind === 0 ? 0.2 : 0.38 + Math.random() * 0.38,
            vy: kind === 0 ? 1.85 + Math.random() * 1.45 : 0.55 + Math.random() * 0.5,
            size: kind === 0 ? 4.4 + Math.random() * 3.8 : 7 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            swayAmp: kind === 0 ? 0.15 : 0.72,
            swaySpeed: 0.022,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind,
            color: kind === 2 ? "#FACC15" : "#FFFFFF",
            alpha: kind === 0 ? 0.76 : 0.9,
          });
        }
      } else if (themeId === "halloween") {
        const batCount = Math.round(9 * budget);
        const wispCount = Math.round(16 * budget);
        const fogCount = Math.round(7 * budget);
        const total = batCount + wispCount + fogCount;
        for (let i = 0; i < total; i++) {
          const kind = i < batCount ? 0 : i < batCount + wispCount ? 1 : 2;
          items.push({
            x: Math.random() * width,
            y: kind === 0 ? height * (0.14 + Math.random() * 0.42) : kind === 2 ? height * (0.72 + Math.random() * 0.22) : Math.random() * height,
            vx: kind === 0 ? (i % 2 === 0 ? 1.25 : -1.25) * (0.8 + Math.random() * 0.55) : kind === 2 ? 0.32 + Math.random() * 0.3 : (Math.random() - 0.5) * 0.28,
            vy: kind === 0 ? (Math.random() - 0.5) * 0.2 : kind === 1 ? -(0.34 + Math.random() * 0.48) : 0,
            size: kind === 0 ? 11 + Math.random() * 7 : kind === 1 ? 4 + Math.random() * 4 : 95 + Math.random() * 75,
            rot: 0,
            rotSpeed: 0,
            swayAmp: kind === 0 ? 0.38 : 0.55,
            swaySpeed: kind === 0 ? 0.15 : 0.02,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind,
            color: "#F97316",
            alpha: kind === 0 ? 0.88 : kind === 1 ? 0.82 : 0.55,
          });
        }
      } else if (themeId === "loykrathong") {
        const lanternCount = Math.round(22 * budget);
        const fireflyCount = Math.round(14 * budget);
        for (let i = 0; i < lanternCount + fireflyCount; i++) {
          const isLantern = i < lanternCount;
          const depth = i % 3;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: isLantern ? -(0.32 + depth * 0.22 + Math.random() * 0.16) : -(0.2 + Math.random() * 0.32),
            size: isLantern ? (depth === 0 ? 6.5 : depth === 1 ? 10.5 : 15) : 3 + Math.random() * 3,
            rot: 0,
            rotSpeed: 0,
            swayAmp: 0.38 + depth * 0.22,
            swaySpeed: 0.018 + Math.random() * 0.01,
            phase: Math.random() * Math.PI * 2,
            depth,
            kind: isLantern ? 0 : 1,
            color: "#FBBF24",
            alpha: isLantern ? (depth === 0 ? 0.62 : depth === 1 ? 0.82 : 0.96) : 0.78,
          });
        }
      } else {
        // default: sunlit botanical studio with rich drifting sage/emerald/amber leaves + sunlit golden motes
        const leafPalette = ["#10B981", "#65A30D", "#D97706", "#F59E0B", "#0D9488", "#EA580C"];
        const count = Math.round(46 * budget);
        for (let i = 0; i < count; i++) {
          const isMote = i % 3 === 0;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: isMote ? 0.18 : 0.52 + Math.random() * 0.52,
            vy: isMote ? -(0.2 + Math.random() * 0.25) : 0.45 + Math.random() * 0.48,
            size: isMote ? 3.5 + Math.random() * 4 : 8 + Math.random() * 6.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.028,
            swayAmp: 0.7,
            swaySpeed: 0.02,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: isMote ? 0 : 1,
            color: isMote ? "#FBBF24" : leafPalette[i % leafPalette.length],
            alpha: isMote ? 0.55 : 0.78,
          });
        }
      }
    };

    seedThemeItems();

    const drawFrame = (now: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Nocturnal twinkling starfield (normalized coords adapt across resize)
      if (themeId === "newyear" || themeId === "loykrathong" || themeId === "halloween") {
        for (const s of stars) {
          s.phase += s.speed * dt;
          const a = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.globalAlpha = a;
          ctx.fillStyle = themeId === "halloween" ? "#E9D5FF" : "#FEF9C3";
          ctx.beginPath();
          ctx.arc(s.nx * width, s.ny * height * 0.72, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Sunlit diagonal light rays for default & songkran
      if (themeId === "default" || themeId === "songkran") {
        ctx.save();
        const rayAlpha = 0.11 + 0.035 * Math.sin(now * 0.0008);
        for (let i = 0; i < 3; i++) {
          const rx = width * (0.08 + i * 0.36);
          const grad = ctx.createLinearGradient(rx, 0, rx + 260, height * 0.88);
          grad.addColorStop(
            0,
            themeId === "songkran"
              ? `rgba(255,255,255,${rayAlpha * 2.1})`
              : `rgba(253,224,71,${rayAlpha * 1.95})`
          );
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(rx, 0);
          ctx.lineTo(rx + 165, 0);
          ctx.lineTo(rx + 380, height * 0.9);
          ctx.lineTo(rx + 145, height * 0.9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // New Year Grand Fireworks
      if (themeId === "newyear") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 12) r.trail.shift();

          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.vy *= Math.pow(0.985, dt);

          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let j = 1; j < r.trail.length; j++) {
              ctx.lineTo(r.trail[j].x, r.trail[j].y);
            }
            ctx.strokeStyle = r.palette[0];
            ctx.lineWidth = 2.4;
            ctx.globalAlpha = 0.78;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.fillStyle = "#FEF9C3";
          ctx.globalAlpha = 0.95;
          ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy > -2.1) {
            explodeBurst(r.x, r.y, r.palette, r.style);
            rockets.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.px = s.x;
          s.py = s.y;
          s.vx *= Math.pow(s.drag, dt);
          s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.alpha -= s.decay * dt;

          if (s.alpha <= 0.03) {
            sparks.splice(i, 1);
            continue;
          }

          const flicker = 0.74 + 0.26 * Math.sin(now * 0.022 + s.twinklePhase);
          const a = Math.max(0, Math.min(1, s.alpha * flicker));

          ctx.beginPath();
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.radius * 2.5;
          ctx.lineCap = "round";
          ctx.globalAlpha = a * 0.26;
          ctx.moveTo(s.px - s.vx * 1.4, s.py - s.vy * 1.4);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          ctx.beginPath();
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.radius;
          ctx.lineCap = "round";
          ctx.globalAlpha = a * 0.95;
          ctx.moveTo(s.px - s.vx * 1.4, s.py - s.vy * 1.4);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          ctx.beginPath();
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha = a * 0.9;
          ctx.arc(s.x, s.y, s.radius * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Songkran expanding water ripples
      if (themeId === "songkran") {
        if (!reducedMotion && ripples.length < 7 && Math.random() < 0.035 * dt) {
          ripples.push({
            x: width * (0.06 + Math.random() * 0.88),
            y: height * (0.78 + Math.random() * 0.16),
            r: 4,
            maxR: 38 + Math.random() * 44,
            alpha: 0.58,
          });
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 0.65 * dt;
          rp.alpha = Math.max(0, 0.58 * (1 - rp.r / rp.maxR));
          if (rp.alpha <= 0.02) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.strokeStyle = "#0284C7";
          ctx.lineWidth = 1.65;
          ctx.globalAlpha = rp.alpha;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Theme-specific ambient items (using pre-rendered glow sprites where glowing)
      for (const it of items) {
        it.phase += it.swaySpeed * dt;
        it.rot += it.rotSpeed * dt;
        it.x += (it.vx + Math.sin(it.phase) * it.swayAmp) * dt;
        it.y += it.vy * dt;

        if (it.vy > 0 && it.y > height + 30) {
          it.y = -24;
          it.x = Math.random() * width;
        } else if (it.vy < 0 && it.y < -36) {
          it.y = height + 28;
          it.x = Math.random() * width;
        }
        if (it.x > width + 115) it.x = -95;
        if (it.x < -115) it.x = width + 95;

        if (themeId === "newyear") {
          const sprite = it.kind === 0 ? goldGlow : cyanGlow;
          const r = it.size * 2.4;
          ctx.globalAlpha = it.alpha * (0.65 + 0.35 * Math.sin(it.phase * 2));
          ctx.drawImage(sprite, it.x - r, it.y - r, r * 2, r * 2);
        } else if (themeId === "christmas") {
          drawSnowflake(it.x, it.y, it.size, it.rot, it.alpha, it.kind === 1);
        } else if (themeId === "cny") {
          if (it.kind === 0) {
            const r = it.size * 2.2;
            ctx.globalAlpha = it.alpha * (0.6 + 0.4 * Math.sin(it.phase * 2));
            ctx.drawImage(goldGlow, it.x - r, it.y - r, r * 2, r * 2);
          } else if (it.kind === 1) {
            drawFlower(it.x, it.y, it.size, it.rot, "#FDA4AF", "#FDE047", it.alpha, "rgba(225,29,72,0.35)");
          } else {
            drawPetal(it.x, it.y, it.size, it.rot, it.phase, it.color, it.alpha);
          }
        } else if (themeId === "valentine") {
          if (it.kind === 0) {
            drawHeart(it.x, it.y, it.size, Math.sin(it.phase) * 0.25, it.color, it.alpha);
          } else {
            drawPetal(it.x, it.y, it.size, it.rot, it.phase, it.color, it.alpha);
          }
        } else if (themeId === "songkran") {
          if (it.kind === 0) {
            drawWaterDrop(it.x, it.y, it.size, it.alpha);
          } else if (it.kind === 1) {
            drawFlower(it.x, it.y, it.size, it.rot, "#FFFFFF", "#FDE047", it.alpha, "rgba(2,132,199,0.45)");
          } else {
            drawFlower(it.x, it.y, it.size, it.rot, "#FACC15", "#D97706", it.alpha, "rgba(217,119,6,0.35)");
          }
        } else if (themeId === "halloween") {
          if (it.kind === 0) {
            drawBat(it.x, it.y, it.size, it.phase * 2.2, it.alpha);
          } else if (it.kind === 1) {
            const r = it.size * 2.8;
            ctx.globalAlpha = it.alpha * (0.55 + 0.45 * Math.sin(it.phase * 2));
            ctx.drawImage(orangeGlow, it.x - r, it.y - r, r * 2, r * 2);
          } else {
            ctx.globalAlpha = it.alpha;
            ctx.drawImage(violetFog, it.x - it.size * 1.4, it.y - it.size * 0.55, it.size * 2.8, it.size * 1.1);
          }
        } else if (themeId === "loykrathong") {
          if (it.kind === 0) {
            const flick = 0.86 + 0.14 * Math.sin(now * 0.008 + it.phase * 3);
            drawKhomLoi(it.x, it.y, it.size, Math.sin(it.phase), flick, it.alpha);
          } else {
            const r = it.size * 2.6;
            ctx.globalAlpha = it.alpha * (0.55 + 0.45 * Math.sin(now * 0.006 + it.phase));
            ctx.drawImage(goldGlow, it.x - r, it.y - r, r * 2, r * 2);
          }
        } else {
          if (it.kind === 0) {
            const r = it.size * 2.2;
            ctx.globalAlpha = it.alpha * (0.55 + 0.45 * Math.sin(it.phase * 2));
            ctx.drawImage(goldGlow, it.x - r, it.y - r, r * 2, r * 2);
          } else {
            drawLeaf(it.x, it.y, it.size, it.rot, it.phase, it.color, it.alpha);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const renderStaticReducedFrame = () => {
      if (themeId === "newyear" && sparks.length > 0) {
        for (let step = 0; step < 12; step++) {
          for (const s of sparks) {
            s.px = s.x;
            s.py = s.y;
            s.vx *= s.drag;
            s.vy = s.vy * s.drag + s.gravity;
            s.x += s.vx;
            s.y += s.vy;
          }
        }
      }
      drawFrame(0, 0);
    };

    let rafId = 0;
    let prevTime = performance.now();
    let lastLaunch = prevTime;

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (isHidden || reducedMotion) {
        stopLoop();
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min((now - prevTime) / 16.67, 2.2);
      prevTime = now;

      if (themeId === "newyear" && now - lastLaunch > 600 && rockets.length < 4 && sparks.length < 380) {
        spawnRocket();
        lastLaunch = now;
      }

      drawFrame(now, dt);
    };

    const startLoop = () => {
      if (rafId || isHidden || reducedMotion) return;
      prevTime = performance.now();
      lastLaunch = prevTime;
      rafId = window.requestAnimationFrame(tick);
    };

    if (reducedMotion) {
      renderStaticReducedFrame();
    } else {
      startLoop();
    }

    const onResize = () => {
      const prevW = width;
      const prevH = height;
      syncCanvasSize();
      if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (const it of items) {
          it.x *= sx;
          it.y *= sy;
        }
        for (const s of sparks) {
          s.x *= sx;
          s.y *= sy;
          s.px *= sx;
          s.py *= sy;
        }
        for (const r of rockets) {
          r.x *= sx;
          r.y *= sy;
          r.targetY *= sy;
        }
      }
      if (reducedMotion) {
        drawFrame(0, 0);
      }
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) {
        stopLoop();
      } else if (!reducedMotion) {
        startLoop();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        if (themeId === "newyear" && sparks.length === 0) {
          const isCompact = width < 768;
          explodeBurst(width * 0.08, height * (isCompact ? 0.28 : 0.22), FIREWORK_PALETTES[1], 2);
          explodeBurst(width * 0.92, height * (isCompact ? 0.26 : 0.2), FIREWORK_PALETTES[0], 1);
          renderStaticReducedFrame();
        } else {
          drawFrame(0, 0);
        }
      } else {
        startLoop();
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [themeId]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}

/**
 * Top corner / upper-sky atmospheric SVG motifs seated flush below the 64px/68px sticky header.
 */
function TopSeasonalFraming({ themeId }: { themeId: FestiveThemeId }) {
  switch (themeId) {
    case "newyear":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-75 sm:top-[68px] sm:px-6">
          <svg viewBox="0 0 180 72" className="h-14 w-28 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M0 2 Q72 48 172 14" fill="none" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 4" />
            {[28, 72, 118, 156].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={[18, 30, 28, 18][idx]}
                r="3.4"
                fill={["#FDE047", "#FB7185", "#38BDF8", "#FDE047"][idx]}
              />
            ))}
          </svg>
          <svg viewBox="0 0 180 72" className="h-14 w-28 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M8 14 Q108 48 180 2" fill="none" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 4" />
            {[24, 62, 108, 152].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={[18, 28, 30, 18][idx]}
                r="3.4"
                fill={["#38BDF8", "#FDE047", "#C084FC", "#FDE047"][idx]}
              />
            ))}
          </svg>
        </div>
      );

    case "christmas":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-0 opacity-90 sm:top-[68px]">
          <svg viewBox="0 0 240 90" className="h-16 w-36 sm:h-22 sm:w-60" aria-hidden="true">
            <path d="M0 7 Q86 62 226 10" fill="none" stroke="#047857" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
            <path d="M0 7 Q86 62 226 10" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="8 6" />
            {[38, 86, 136, 186].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={[28, 42, 38, 22][i]} r="8" fill="#FDE047" opacity="0.4" />
                <circle cx={x} cy={[28, 42, 38, 22][i]} r="3.6" fill={i % 2 === 0 ? "#F59E0B" : "#EF4444"} />
              </g>
            ))}
          </svg>
          <svg viewBox="0 0 240 90" className="h-16 w-36 sm:h-22 sm:w-60" aria-hidden="true">
            <path d="M14 10 Q154 62 240 7" fill="none" stroke="#047857" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
            <path d="M14 10 Q154 62 240 7" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="8 6" />
            {[54, 104, 154, 202].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={[22, 38, 42, 28][i]} r="8" fill="#FDE047" opacity="0.4" />
                <circle cx={x} cy={[22, 38, 42, 28][i]} r="3.6" fill={i % 2 === 0 ? "#EF4444" : "#F59E0B"} />
              </g>
            ))}
          </svg>
        </div>
      );

    case "cny":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-92 sm:top-[68px] sm:px-8">
          {/* Hanging Ornate Crimson Palace Lantern Left with warm glow */}
          <svg viewBox="0 0 130 160" className="seasonal-lantern-sway h-26 w-20 sm:h-36 sm:w-30" aria-hidden="true">
            <defs>
              <radialGradient id="cnyLanternHaloL" cx="50%" cy="42%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#FB923C" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="65" cy="64" r="56" fill="url(#cnyLanternHaloL)" />
            <line x1="65" y1="0" x2="65" y2="26" stroke="#B45309" strokeWidth="2.6" />
            <rect x="48" y="26" width="34" height="7" rx="2" fill="#F59E0B" />
            <ellipse cx="65" cy="60" rx="34" ry="28" fill="#DC2626" />
            <path d="M65 32V88M48 35C38 50 38 70 48 85M82 35C92 50 92 70 82 85" stroke="#FDE047" strokeWidth="1.6" fill="none" />
            <rect x="51" y="87" width="28" height="6" rx="2" fill="#F59E0B" />
            <path d="M57 93V126M65 93V136M73 93V126" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          {/* Hanging Ornate Crimson Palace Lantern Right (staggered phase + self-contained gradient!) */}
          <svg
            viewBox="0 0 130 160"
            style={{ animationDelay: "-2.6s" }}
            className="seasonal-lantern-sway h-26 w-20 sm:h-36 sm:w-30"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="cnyLanternHaloR" cx="50%" cy="42%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#FB923C" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="65" cy="64" r="56" fill="url(#cnyLanternHaloR)" />
            <line x1="65" y1="0" x2="65" y2="26" stroke="#B45309" strokeWidth="2.6" />
            <rect x="48" y="26" width="34" height="7" rx="2" fill="#F59E0B" />
            <ellipse cx="65" cy="60" rx="34" ry="28" fill="#DC2626" />
            <path d="M65 32V88M48 35C38 50 38 70 48 85M82 35C92 50 92 70 82 85" stroke="#FDE047" strokeWidth="1.6" fill="none" />
            <rect x="51" y="87" width="28" height="6" rx="2" fill="#F59E0B" />
            <path d="M57 93V126M65 93V136M73 93V126" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );

    case "halloween":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex items-start justify-between px-3 sm:top-[68px] sm:px-10">
          <svg viewBox="0 0 140 140" className="h-22 w-22 opacity-40 sm:h-30 sm:w-30" aria-hidden="true">
            <path
              d="M0 0 L130 22 M0 0 L108 66 M0 0 L68 108 M0 0 L22 130 M32 5 Q24 24 5 32 M64 11 Q48 48 11 64 M98 16 Q72 72 16 98"
              fill="none"
              stroke="#E9D5FF"
              strokeWidth="1.4"
            />
          </svg>
          <svg viewBox="0 0 150 150" className="h-22 w-22 sm:h-32 sm:w-32" aria-hidden="true">
            <defs>
              <radialGradient id="hwMoonAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#FDE047" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="75" cy="75" r="72" fill="url(#hwMoonAura)" />
            <circle cx="75" cy="75" r="35" fill="#FEF9C3" />
            <circle cx="63" cy="66" r="6" fill="#FDE68A" opacity="0.65" />
            <circle cx="88" cy="84" r="8" fill="#FDE68A" opacity="0.58" />
          </svg>
        </div>
      );

    case "loykrathong":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-end px-4 sm:top-[68px] sm:px-12">
          <svg viewBox="0 0 160 160" className="h-24 w-24 sm:h-36 sm:w-36" aria-hidden="true">
            <defs>
              <radialGradient id="lkMoonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.96" />
                <stop offset="40%" stopColor="#FDE68A" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="80" r="78" fill="url(#lkMoonGlow)" />
            <circle cx="80" cy="80" r="35" fill="#FFFBEB" />
          </svg>
        </div>
      );

    case "songkran":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-88 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 190 96" className="h-16 w-32 sm:h-22 sm:w-46" aria-hidden="true">
            <path d="M0 4 Q64 34 150 10" fill="none" stroke="#15803D" strokeWidth="3" />
            {[30, 56, 82, 108, 134].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={18 + (idx % 2) * 14} r="6.8" fill="#FACC15" stroke="#D97706" strokeWidth="0.9" />
                <circle cx={x + 4} cy={32 + (idx % 2) * 10} r="5.2" fill="#FDE047" />
              </g>
            ))}
          </svg>
          <svg viewBox="0 0 190 96" className="h-16 w-32 sm:h-22 sm:w-46" aria-hidden="true">
            <path d="M40 10 Q126 34 190 4" fill="none" stroke="#15803D" strokeWidth="3" />
            {[56, 82, 108, 134, 160].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={18 + (idx % 2) * 14} r="6.8" fill="#FACC15" stroke="#D97706" strokeWidth="0.9" />
                <circle cx={x - 4} cy={32 + (idx % 2) * 10} r="5.2" fill="#FDE047" />
              </g>
            ))}
          </svg>
        </div>
      );

    case "valentine":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-3 opacity-80 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 180 76" className="h-14 w-30 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M0 4 Q72 48 168 12" fill="none" stroke="#F472B6" strokeWidth="1.8" strokeDasharray="4 4" />
            <path d="M58 29 C58 29 48 22 48 16 C48 12 51 10 54 10 C56 10 57.5 11.2 58 12.5 C58.5 11.2 60 10 62 10 C65 10 68 12 68 16 C68 22 58 29 58 29 Z" fill="#EC4899" />
            <path d="M116 26 C116 26 108 20 108 15 C108 12 110 10 113 10 C114.5 10 115.6 11 116 12 C116.4 11 117.5 10 119 10 C122 10 124 12 124 15 C124 20 116 26 116 26 Z" fill="#FB7185" />
          </svg>
          <svg viewBox="0 0 180 76" className="h-14 w-30 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M12 12 Q108 48 180 4" fill="none" stroke="#F472B6" strokeWidth="1.8" strokeDasharray="4 4" />
            <path d="M64 26 C64 26 56 20 56 15 C56 12 58 10 61 10 C62.5 10 63.6 11 64 12 C64.4 11 65.5 10 67 10 C70 10 72 12 72 15 C72 20 64 26 64 26 Z" fill="#FB7185" />
            <path d="M122 29 C122 29 112 22 112 16 C112 12 115 10 118 10 C120 10 121.5 11.2 122 12.5 C122.5 11.2 124 10 126 10 C129 10 132 12 132 16 C132 22 122 29 122 29 Z" fill="#EC4899" />
          </svg>
        </div>
      );

    case "default":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-70 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 180 86" className="h-16 w-32 sm:h-20 sm:w-44" aria-hidden="true">
            <path d="M0 6 Q64 32 146 14" fill="none" stroke="#0D9488" strokeWidth="2.4" />
            <ellipse cx="42" cy="19" rx="13" ry="6.2" fill="#34D399" transform="rotate(-18 42 19)" />
            <ellipse cx="82" cy="25" rx="14" ry="6.5" fill="#10B981" transform="rotate(14 82 25)" />
            <ellipse cx="122" cy="18" rx="12" ry="5.8" fill="#F59E0B" transform="rotate(-12 122 18)" />
          </svg>
          <svg viewBox="0 0 180 86" className="h-16 w-32 sm:h-20 sm:w-44" aria-hidden="true">
            <path d="M34 14 Q116 32 180 6" fill="none" stroke="#0D9488" strokeWidth="2.4" />
            <ellipse cx="58" cy="18" rx="12" ry="5.8" fill="#F59E0B" transform="rotate(12 58 18)" />
            <ellipse cx="98" cy="25" rx="14" ry="6.5" fill="#10B981" transform="rotate(-14 98 25)" />
            <ellipse cx="138" cy="19" rx="13" ry="6.2" fill="#34D399" transform="rotate(18 138 19)" />
          </svg>
        </div>
      );
  }
}

/**
 * Responsive Two-Layer Scenic Horizon:
 * 1) Edge-to-edge full-width terrain/water/skyline base (`preserveAspectRatio="none"`)
 * 2) Edge-anchored responsive landmark clusters (`pr-40 sm:pr-64` keeps bottom-right switcher 100% clear
 *    while ensuring left & right festival hero landmarks stay visible on both 390px mobile and 1440px+ desktop!)
 */
function BottomSeasonalHorizon({ themeId }: { themeId: FestiveThemeId }) {
  switch (themeId) {
    case "newyear":
      return (
        <div className="relative w-full">
          {/* Full-width continuous bridge & waterfront silhouette */}
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <defs>
              <linearGradient id="nyRiverBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#050817" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <path d="M220 116 Q720 42 1220 116" fill="none" stroke="#FBBF24" strokeOpacity="0.34" strokeWidth="2.6" />
            <rect x="0" y="114" width="1440" height="46" fill="url(#nyRiverBg)" />
            <path d="M120 132 H320 M540 138 H740 M880 130 H1080 M1160 138 H1340" stroke="#FBBF24" strokeOpacity="0.34" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          {/* Edge-anchored illuminated city skyline towers (visible on mobile & desktop, clear of switcher!) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-end justify-between px-2 pr-44 sm:bottom-6 sm:px-6 sm:pr-64">
            <svg viewBox="0 0 260 120" className="h-20 w-40 sm:h-32 sm:w-64" aria-hidden="true">
              <path d="M0 120 V68 H44 V38 H88 V74 H122 V20 H176 V70 H212 V48 H260 V120 Z" fill="#0F172A" />
              {[
                [136, 34], [152, 34], [136, 50], [152, 50], [136, 66],
                [56, 52], [70, 52], [56, 68], [224, 62], [240, 62],
              ].map(([wx, wy], i) => (
                <rect key={i} x={wx} y={wy} width="8" height="10" rx="1.5" fill={i % 2 === 0 ? "#FDE047" : "#F59E0B"} opacity="0.88" />
              ))}
            </svg>
            <svg viewBox="0 0 240 120" className="hidden h-20 w-36 sm:block sm:h-32 sm:w-60" aria-hidden="true">
              <path d="M0 120 V66 H46 V40 H94 V76 H132 V18 H186 V68 H240 V120 Z" fill="#0F172A" />
              {[
                [146, 32], [164, 32], [146, 48], [164, 48], [146, 64],
                [58, 54], [74, 54], [14, 78], [202, 80],
              ].map(([wx, wy], i) => (
                <rect key={i} x={wx} y={wy} width="8" height="10" rx="1.5" fill={i % 2 === 0 ? "#F59E0B" : "#FDE047"} opacity="0.86" />
              ))}
            </svg>
          </div>
        </div>
      );

    case "christmas":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <path d="M0 118 Q280 56 580 108 T1120 96 T1440 112 V160 H0 Z" fill="#BFDBFE" opacity="0.65" />
            <path d="M0 130 Q360 88 760 124 T1440 116 V160 H0 Z" fill="#FFFFFF" opacity="0.94" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 pr-44 sm:px-6 sm:pr-64">
            {/* Left Snow-Capped Evergreen Trees & Gifts */}
            <svg viewBox="0 0 240 135" className="h-24 w-44 sm:h-36 sm:w-64" aria-hidden="true">
              <rect x="48" y="102" width="12" height="26" rx="2" fill="#78350F" />
              <polygon points="54,18 16,70 92,70" fill="#10B981" />
              <polygon points="54,18 36,42 72,42" fill="#FFFFFF" opacity="0.85" />
              <polygon points="54,44 8,106 100,106" fill="#047857" />
              <polygon points="54,6 57,14 65,14 59,19 61,27 54,22 47,27 49,19 43,14 51,14" fill="#FBBF24" />
              <circle cx="38" cy="74" r="4" fill="#EF4444" />
              <circle cx="70" cy="88" r="4" fill="#FDE047" />
              <circle cx="48" cy="94" r="3.5" fill="#38BDF8" />
              <rect x="116" y="90" width="40" height="38" rx="5" fill="#E11D48" />
              <rect x="133" y="90" width="6" height="38" fill="#FDE047" />
              <rect x="116" y="105" width="40" height="6" fill="#FDE047" />
              <rect x="164" y="98" width="32" height="30" rx="4" fill="#0284C7" />
              <rect x="177" y="98" width="6" height="30" fill="#FFFFFF" />
            </svg>
            {/* Right Snow-Capped Cozy Lit Cabin + Snowman */}
            <svg viewBox="0 0 250 135" className="hidden h-24 w-44 sm:block sm:h-36 sm:w-68" aria-hidden="true">
              <defs>
                <radialGradient id="cabinWinGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="42" cy="106" r="19" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.8" />
              <circle cx="42" cy="76" r="13.5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.8" />
              <rect x="30" y="88" width="24" height="5" rx="2.5" fill="#E11D48" />
              <circle cx="37" cy="74" r="1.8" fill="#0F172A" />
              <circle cx="47" cy="74" r="1.8" fill="#0F172A" />
              <polygon points="42,77 52,79 42,81" fill="#F97316" />
              {/* Cozy Cabin with Snow Cap & Window Glow */}
              <polygon points="88,78 134,44 180,78" fill="#9A3412" />
              <path d="M84 78 L134 40 L184 78 L174 78 L134 49 L94 78 Z" fill="#FFFFFF" />
              <rect x="98" y="78" width="72" height="48" fill="#78350F" />
              <circle cx="118" cy="100" r="20" fill="url(#cabinWinGlow)" />
              <circle cx="150" cy="100" r="20" fill="url(#cabinWinGlow)" />
              <rect x="110" y="92" width="16" height="16" rx="2" fill="#FEF08A" />
              <rect x="142" y="92" width="16" height="16" rx="2" fill="#FEF08A" />
              <rect x="208" y="102" width="10" height="24" rx="2" fill="#78350F" />
              <polygon points="213,34 180,104 246,104" fill="#059669" />
              <polygon points="213,34 198,64 228,64" fill="#FFFFFF" opacity="0.82" />
            </svg>
          </div>
        </div>
      );

    case "cny":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <path d="M0 120 Q160 88 320 116 T640 112 T960 118 T1280 110 T1440 118 V160 H0 Z" fill="#FED7AA" opacity="0.7" />
            <path d="M0 136 Q200 110 400 134 T800 130 T1200 136 T1440 130 V160 H0 Z" fill="#FDBA74" opacity="0.58" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 pr-44 sm:px-6 sm:pr-64">
            {/* Two-Tier Upturned Chinese Pagoda Roof + Plum Blossom Branch */}
            <svg viewBox="0 0 280 135" className="h-24 w-48 sm:h-36 sm:w-72" aria-hidden="true">
              <line x1="88" y1="10" x2="88" y2="26" stroke="#D97706" strokeWidth="3" />
              <circle cx="88" cy="10" r="4" fill="#FACC15" />
              <path d="M40 50 Q88 42 88 22 Q88 42 136 50 L124 56 H52 Z" fill="#DC2626" />
              <rect x="60" y="56" width="56" height="22" fill="#991B1B" />
              <path d="M16 90 Q88 78 88 64 Q88 78 160 90 L144 96 H32 Z" fill="#B91C1C" />
              <rect x="44" y="96" width="88" height="36" fill="#7F1D1D" />
              <rect x="74" y="106" width="28" height="26" rx="12" fill="#FDE047" opacity="0.8" />
              {/* Plum Blossom Branch */}
              <path d="M166 126 Q206 88 264 78" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="208" cy="94" r="8" fill="#FB7185" />
              <circle cx="238" cy="82" r="9.5" fill="#F43F5E" />
              <circle cx="238" cy="82" r="2.8" fill="#FDE047" />
              <circle cx="260" cy="78" r="6.5" fill="#FDA4AF" />
            </svg>
            {/* Stacked Golden Yuanbao Ingots */}
            <svg viewBox="0 0 220 120" className="hidden h-22 w-40 sm:block sm:h-30 sm:w-56" aria-hidden="true">
              <path d="M22 86 C34 62 94 62 106 86 L120 106 H8 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
              <ellipse cx="64" cy="72" rx="24" ry="12" fill="#FEF08A" />
              <path d="M114 92 C124 72 174 72 184 92 L196 108 H102 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
              <ellipse cx="149" cy="80" rx="20" ry="10" fill="#FDE047" />
            </svg>
          </div>
        </div>
      );

    case "valentine":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <path d="M0 120 Q280 76 560 116 T1120 108 T1440 118 V160 H0 Z" fill="#FBCFE8" opacity="0.68" />
            <path d="M0 136 Q360 102 720 132 T1440 126 V160 H0 Z" fill="#F9A8D4" opacity="0.52" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 220 125" className="h-22 w-40 sm:h-32 sm:w-56" aria-hidden="true">
              <path d="M46 108 C46 108 10 82 10 58 C10 44 22 34 34 34 C41 34 44.5 40 46 46 C47.5 40 51 34 58 34 C70 34 82 44 82 58 C82 82 46 108 46 108 Z" fill="#EC4899" />
              <rect x="104" y="64" width="84" height="54" rx="8" fill="#FFFFFF" stroke="#F472B6" strokeWidth="2.4" />
              <path d="M104 66 L146 96 L188 66" fill="none" stroke="#F472B6" strokeWidth="2.4" />
              <circle cx="146" cy="94" r="7.5" fill="#E11D48" />
            </svg>
            <svg viewBox="0 0 210 125" className="hidden h-22 w-38 sm:block sm:h-32 sm:w-52" aria-hidden="true">
              <path d="M42 66 Q30 48 52 58 Q74 48 62 66" fill="none" stroke="#EC4899" strokeWidth="3.2" />
              <rect x="20" y="66" width="64" height="52" rx="8" fill="#F472B6" />
              <rect x="48" y="66" width="8" height="52" fill="#FFFFFF" />
              <rect x="20" y="88" width="64" height="8" fill="#FFFFFF" />
              <path d="M148 110 C148 110 112 84 112 60 C112 46 124 36 136 36 C143 36 146.5 42 148 48 C149.5 42 153 36 160 36 C172 36 184 46 184 60 C184 84 148 110 148 110 Z" fill="#FB7185" />
            </svg>
          </div>
        </div>
      );

    case "songkran":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            {/* Distant Sunlit Thai Temple Chedi Silhouette */}
            <path d="M686 116 L720 34 L754 116 Z M702 116 L720 68 L738 116 Z" fill="#0284C7" opacity="0.2" />
            <g className="seasonal-wave-drift">
              <path d="M-40 118 Q120 88 280 118 T600 118 T920 118 T1240 118 T1560 118 V160 H-40 Z" fill="#7DD3FC" opacity="0.68" />
              <path d="M-40 134 Q140 110 320 134 T680 134 T1040 134 T1480 134 V160 H-40 Z" fill="#38BDF8" opacity="0.72" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            {/* Silver Thai Khun Water Bowl with Fluid Translucent Splash Arcs */}
            <svg viewBox="0 0 210 135" className="h-24 w-40 sm:h-34 sm:w-56" aria-hidden="true">
              <defs>
                <linearGradient id="splashArc" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#0284C7" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.88" />
                </linearGradient>
              </defs>
              {/* Layered translucent water splash plumes */}
              <path d="M62 84 Q34 52 24 38 Q48 46 72 78 Z" fill="url(#splashArc)" />
              <path d="M96 78 Q94 34 112 18 Q116 44 108 78 Z" fill="url(#splashArc)" />
              <path d="M126 84 Q154 50 174 42 Q154 64 134 86 Z" fill="url(#splashArc)" />
              <circle cx="20" cy="30" r="5" fill="#38BDF8" />
              <circle cx="118" cy="14" r="6" fill="#0EA5E9" />
              <circle cx="180" cy="36" r="4.5" fill="#7DD3FC" />
              <circle cx="72" cy="40" r="3.5" fill="#FFFFFF" opacity="0.9" />
              {/* Engraved Silver Bowl */}
              <path d="M52 84 C52 118 144 118 144 84 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.2" />
              <path d="M62 96 Q98 106 134 96" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
              <ellipse cx="98" cy="84" rx="46" ry="9" fill="#BAE6FD" stroke="#64748B" strokeWidth="1.8" />
            </svg>
            {/* Thai Jasmine Phuang Malai Garland */}
            <svg viewBox="0 0 170 135" className="hidden h-24 w-32 sm:block sm:h-34 sm:w-44" aria-hidden="true">
              <circle cx="84" cy="68" r="28" fill="none" stroke="#FFFFFF" strokeWidth="13" />
              <circle cx="84" cy="68" r="28" fill="none" stroke="#38BDF8" strokeWidth="1.2" opacity="0.5" />
              <circle cx="84" cy="68" r="28" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="7 9" />
              <circle cx="84" cy="96" r="9.5" fill="#EC4899" />
              <circle cx="71" cy="108" r="5.5" fill="#FDE047" stroke="#D97706" strokeWidth="0.9" />
              <circle cx="97" cy="108" r="5.5" fill="#FDE047" stroke="#D97706" strokeWidth="0.9" />
            </svg>
          </div>
        </div>
      );

    case "halloween":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <path d="M0 118 Q280 76 580 116 T1120 108 T1440 120 V160 H0 Z" fill="#1E1038" opacity="0.94" />
            <path d="M0 124 H1440 M0 142 H1440" stroke="#090514" strokeWidth="3" opacity="0.72" />
            {Array.from({ length: 36 }, (_, i) => (
              <line key={i} x1={20 + i * 40} y1="104" x2={20 + i * 40} y2="160" stroke="#090514" strokeWidth="2.5" opacity="0.68" />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            {/* Two Carved Glowing Jack-o'-Lanterns with Warm Ground Glow */}
            <svg viewBox="0 0 210 130" className="h-24 w-40 sm:h-34 sm:w-56" aria-hidden="true">
              <defs>
                <radialGradient id="hwPumpkinGlow" cx="50%" cy="65%" r="50%">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="96" cy="96" rx="92" ry="34" fill="url(#hwPumpkinGlow)" />
              {/* Primary Jack-o'-Lantern */}
              <rect x="52" y="42" width="10" height="16" rx="2" fill="#15803D" />
              <ellipse cx="57" cy="84" rx="38" ry="28" fill="#EA580C" />
              <ellipse cx="57" cy="84" rx="22" ry="28" fill="#F97316" />
              <polygon points="41,76 50,68 53,79" fill="#FEF08A" />
              <polygon points="73,76 64,68 61,79" fill="#FEF08A" />
              <path d="M41 92 Q57 104 73 92" fill="none" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
              {/* Secondary Carved Pumpkin with stem, ribs & grin */}
              <rect x="132" y="64" width="7" height="12" rx="2" fill="#15803D" />
              <ellipse cx="135" cy="94" rx="25" ry="19" fill="#EA580C" />
              <ellipse cx="135" cy="94" rx="14" ry="19" fill="#FB923C" />
              <polygon points="124,89 130,84 132,91" fill="#FEF08A" />
              <polygon points="146,89 140,84 138,91" fill="#FEF08A" />
              <path d="M126 99 Q135 106 144 99" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            {/* Friendly Floating Ghost + Gnarled Tree */}
            <svg viewBox="0 0 190 130" className="hidden h-24 w-36 sm:block sm:h-34 sm:w-48" aria-hidden="true">
              <path d="M128 124 V44 Q110 24 88 18 M128 68 Q154 46 174 40" stroke="#090514" strokeWidth="6.5" fill="none" strokeLinecap="round" />
              <g transform="translate(26, 20)">
                <g className="seasonal-bottom-bob">
                  <path d="M8 86 V40 C8 22 50 22 50 40 V86 L39 76 L29 86 L19 76 Z" fill="#F8FAFC" opacity="0.94" />
                  <circle cx="22" cy="44" r="3.4" fill="#0F172A" />
                  <circle cx="36" cy="44" r="3.4" fill="#0F172A" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      );

    case "loykrathong":
      return (
        <div className="relative w-full">
          {/* Full-width Serene Moonlit Chao Phraya River & Temple Silhouette */}
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-24 w-full sm:h-36" aria-hidden="true">
            <defs>
              <linearGradient id="lkRiverBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#050B1F" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <path d="M110 112 L138 42 L166 112 Z M168 112 L186 68 L204 112 Z M1160 112 L1188 38 L1216 112 Z" fill="#0F172A" opacity="0.72" />
            <rect x="0" y="108" width="1440" height="52" fill="url(#lkRiverBg)" />
            <path d="M980 124 H1160 M1015 134 H1135 M1040 144 H1110" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          {/* Floating Lotus Krathongs seated cleanly ON the river (outer translate never clobbered by inner CSS bob!) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-1 flex items-end justify-between px-4 pr-44 sm:bottom-2 sm:px-10 sm:pr-64">
            <svg viewBox="0 0 140 100" className="h-20 w-28 sm:h-26 sm:w-38" aria-hidden="true">
              <defs>
                <radialGradient id="krathongCandleGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Water shimmer reflection below krathong */}
              <ellipse cx="70" cy="86" rx="44" ry="5" fill="#FDE68A" opacity="0.24" />
              <g transform="translate(14, 6)">
                <g className="seasonal-bottom-bob">
                  <circle cx="56" cy="30" r="26" fill="url(#krathongCandleGlow)" />
                  <ellipse cx="56" cy="68" rx="44" ry="12" fill="#059669" />
                  <path d="M22 64 L38 42 L56 58 L74 42 L90 64 Z" fill="#F472B6" />
                  <path d="M32 64 L45 47 L56 60 L67 47 L80 64 Z" fill="#F9A8D4" />
                  <rect x="53.5" y="32" width="5" height="24" fill="#FEF08A" />
                  <ellipse cx="56" cy="26" rx="5" ry="8.5" fill="#F59E0B" />
                </g>
              </g>
            </svg>
            <svg viewBox="0 0 140 100" className="hidden h-18 w-26 sm:block sm:h-24 sm:w-34" aria-hidden="true">
              <defs>
                <radialGradient id="krathongCandleGlowR" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="70" cy="86" rx="40" ry="4.5" fill="#FDE68A" opacity="0.24" />
              <g transform="translate(18, 10)">
                <g style={{ animationDelay: "-2.8s" }} className="seasonal-bottom-bob">
                  <circle cx="52" cy="30" r="24" fill="url(#krathongCandleGlowR)" />
                  <ellipse cx="52" cy="66" rx="40" ry="11" fill="#10B981" />
                  <path d="M20 62 L36 42 L52 56 L68 42 L84 62 Z" fill="#FB7185" />
                  <rect x="50" y="34" width="4.5" height="22" fill="#FEF08A" />
                  <ellipse cx="52.2" cy="28" rx="4.5" ry="7.5" fill="#F59E0B" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      );

    case "default":
      return (
        <div className="relative w-full">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-22 w-full sm:h-34" aria-hidden="true">
            <path d="M0 116 Q320 72 680 114 T1440 104 V160 H0 Z" fill="#BAE6FD" opacity="0.52" />
            <path d="M0 132 Q380 96 760 128 T1440 122 V160 H0 Z" fill="#A7F3D0" opacity="0.52" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 180 110" className="h-20 w-32 sm:h-28 sm:w-44" aria-hidden="true">
              <path d="M36 104 Q32 54 64 20" stroke="#0D9488" strokeWidth="3.2" fill="none" />
              <ellipse cx="24" cy="70" rx="16" ry="7.5" fill="#34D399" transform="rotate(-32 24 70)" />
              <ellipse cx="52" cy="58" rx="16" ry="7.5" fill="#10B981" transform="rotate(28 52 58)" />
              <ellipse cx="44" cy="34" rx="13" ry="6.5" fill="#F59E0B" transform="rotate(-18 44 34)" />
              <path d="M104 104 Q112 68 134 46" stroke="#65A30D" strokeWidth="2.8" fill="none" />
              <ellipse cx="118" cy="76" rx="14" ry="6.5" fill="#84CC16" transform="rotate(-24 118 76)" />
              <ellipse cx="136" cy="56" rx="12" ry="6" fill="#D97706" transform="rotate(20 136 56)" />
            </svg>
            <svg viewBox="0 0 160 110" className="hidden h-20 w-28 sm:block sm:h-28 sm:w-40" aria-hidden="true">
              <path d="M116 104 Q120 54 88 20" stroke="#0D9488" strokeWidth="3.2" fill="none" />
              <ellipse cx="128" cy="70" rx="16" ry="7.5" fill="#34D399" transform="rotate(32 128 70)" />
              <ellipse cx="100" cy="58" rx="16" ry="7.5" fill="#10B981" transform="rotate(-28 100 58)" />
              <ellipse cx="108" cy="34" rx="13" ry="6.5" fill="#D97706" transform="rotate(18 108 34)" />
            </svg>
          </div>
        </div>
      );
  }
}

export default function FestiveParallaxBg({ themeId }: FestiveParallaxBgProps) {
  const theme = FESTIVE_THEMES[themeId];
  const glows = THEME_GLOWS[themeId];

  return (
    <div
      aria-hidden="true"
      data-seasonal-theme={themeId}
      data-dark-sky={theme.isDarkSky ? "true" : "false"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
      }}
      className={`overflow-hidden bg-gradient-to-br ${theme.gradientClass} transition-colors duration-700`}
    >
      {/* Multi-Tone Atmospheric Glow & Light Sources */}
      <div
        className="absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full blur-3xl"
        style={{ background: glows.topLeft }}
      />
      <div
        className="absolute top-1/5 -right-24 h-[440px] w-[440px] rounded-full blur-3xl"
        style={{ background: glows.topRight }}
      />
      <div
        className="absolute inset-x-0 -bottom-20 mx-auto h-64 max-w-5xl rounded-full blur-3xl"
        style={{ background: glows.bottomCenter }}
      />

      {/* Unified 60fps Canvas Effects Engine (Fireworks, Snow, Lanterns, Water, Petals, Leaves, Bats/Fog) */}
      <SeasonalCanvasEngine themeId={themeId} />

      {/* Top Corner & Upper-Sky Seasonal Framing Motifs (flush below 64px/68px header) */}
      <TopSeasonalFraming themeId={themeId} />

      {/* Seamless Responsive Two-Layer Scenic Horizon */}
      <div className="absolute inset-x-0 bottom-0">
        <BottomSeasonalHorizon themeId={themeId} />
      </div>
    </div>
  );
}
