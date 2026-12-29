"use client";

import { useEffect, useRef } from "react";
import { FESTIVE_THEMES } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

interface FestiveParallaxBgProps {
  themeId: FestiveThemeId;
}

const THEME_GLOWS: Record<
  FestiveThemeId,
  {
    topLeft: string;
    topRight: string;
    auroraRibbon: string;
    bottomHorizon: string;
  }
> = {
  newyear: {
    topLeft: "radial-gradient(circle, rgba(99,102,241,0.38) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(244,63,94,0.28) 0%, rgba(251,191,36,0.16) 45%, transparent 72%)",
    auroraRibbon:
      "linear-gradient(105deg, rgba(56,189,248,0.14) 0%, rgba(168,85,247,0.22) 38%, rgba(244,63,94,0.18) 68%, rgba(251,191,36,0.16) 100%)",
    bottomHorizon:
      "linear-gradient(to top, rgba(99,102,241,0.44) 0%, rgba(168,85,247,0.24) 36%, rgba(251,191,36,0.12) 56%, transparent 82%)",
  },
  christmas: {
    topLeft: "radial-gradient(circle, rgba(147,197,253,0.56) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.36) 0%, rgba(167,243,208,0.22) 50%, transparent 72%)",
    auroraRibbon:
      "linear-gradient(100deg, rgba(56,189,248,0.18) 0%, rgba(52,211,153,0.2) 45%, rgba(253,224,71,0.16) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(255,255,255,0.82) 0%, rgba(186,230,253,0.38) 55%, transparent 78%)",
  },
  cny: {
    topLeft: "radial-gradient(circle, rgba(252,165,165,0.55) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.55) 0%, transparent 70%)",
    auroraRibbon:
      "linear-gradient(102deg, rgba(239,68,68,0.14) 0%, rgba(245,158,11,0.2) 50%, rgba(251,113,133,0.14) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(251,146,60,0.36) 0%, rgba(254,202,202,0.26) 52%, transparent 78%)",
  },
  valentine: {
    topLeft: "radial-gradient(circle, rgba(251,207,232,0.75) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,164,175,0.58) 0%, rgba(254,240,138,0.2) 55%, transparent 72%)",
    auroraRibbon:
      "linear-gradient(104deg, rgba(244,114,182,0.18) 0%, rgba(251,113,133,0.16) 50%, rgba(192,132,252,0.14) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(244,114,182,0.32) 0%, rgba(251,207,232,0.28) 55%, transparent 78%)",
  },
  songkran: {
    topLeft: "radial-gradient(circle, rgba(125,211,252,0.64) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,224,71,0.42) 0%, rgba(103,232,249,0.44) 50%, transparent 72%)",
    auroraRibbon:
      "linear-gradient(100deg, rgba(6,182,212,0.16) 0%, rgba(56,189,248,0.2) 48%, rgba(253,224,71,0.18) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(14,165,233,0.36) 0%, rgba(125,211,252,0.28) 55%, transparent 78%)",
  },
  halloween: {
    topLeft: "radial-gradient(circle, rgba(147,51,234,0.38) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(251,146,60,0.32) 0%, rgba(250,204,21,0.15) 55%, transparent 72%)",
    auroraRibbon:
      "linear-gradient(105deg, rgba(168,85,247,0.22) 0%, rgba(249,115,22,0.16) 52%, rgba(88,28,135,0.25) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(249,115,22,0.32) 0%, rgba(126,34,206,0.28) 55%, transparent 78%)",
  },
  loykrathong: {
    topLeft: "radial-gradient(circle, rgba(56,189,248,0.26) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(253,230,138,0.38) 0%, transparent 70%)",
    auroraRibbon:
      "linear-gradient(102deg, rgba(56,189,248,0.12) 0%, rgba(251,191,36,0.18) 52%, rgba(244,114,182,0.12) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(251,191,36,0.34) 0%, rgba(30,58,138,0.3) 55%, transparent 78%)",
  },
  default: {
    topLeft: "radial-gradient(circle, rgba(253,230,138,0.52) 0%, transparent 70%)",
    topRight: "radial-gradient(circle, rgba(167,243,208,0.5) 0%, transparent 70%)",
    auroraRibbon:
      "linear-gradient(100deg, rgba(253,224,71,0.16) 0%, rgba(52,211,153,0.16) 50%, rgba(56,189,248,0.14) 100%)",
    bottomHorizon: "radial-gradient(ellipse at 50% 100%, rgba(167,243,208,0.4) 0%, rgba(186,230,253,0.32) 55%, transparent 78%)",
  },
};

const FIREWORK_PALETTES: ReadonlyArray<[string, string, string]> = [
  ["#FBBF24", "#FEF08A", "#FFFFFF"], // Imperial Champagne Gold
  ["#FB7185", "#F43F5E", "#FDE047"], // Ruby Rose → Gold
  ["#38BDF8", "#7DD3FC", "#FEF9C3"], // Sapphire Cyan → Starlight
  ["#C084FC", "#E879F9", "#FDE047"], // Royal Violet → Amber
  ["#34D399", "#6EE7B7", "#FEF08A"], // Emerald Mint → Gold
];

interface StarDot {
  nx: number;
  ny: number;
  r: number;
  phase: number;
  speed: number;
  isCross: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: [string, string, string];
  style: 0 | 1 | 2 | 3;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  endColor: string;
  radius: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  twinklePhase: number;
  crackle: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  spriteIdx: number;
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
    g.addColorStop(0.42, midColor);
    g.addColorStop(1, outerColor);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
  }
  return c;
}

/**
 * Grandmaster v3 60fps DPR-capped Canvas Engine:
 * - Curved comet-trail fireworks (4 shell types) + atmospheric sky flash + live waterfront reflections
 * - 3-depth parallax snowflakes, 40+ perspective Khom Loi sky lanterns, 3D-tumbling petals & leaves,
 *   tropical water caustics & ripples, moonlit rim-lit bats & volumetric twilight mist
 * - Pre-rendered glow sprites (zero per-frame radial gradients), proportional resize rescaling,
 *   mobile budgeting, visibility pause, and prefers-reduced-motion compliance.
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
    let sunRayGrad: CanvasGradient | null = null;

    const buildSunRayGrad = () => {
      if (themeId !== "default" && themeId !== "songkran") {
        sunRayGrad = null;
        return;
      }
      const g = ctx.createLinearGradient(0, 0, 260, height * 0.88);
      g.addColorStop(0, themeId === "songkran" ? "rgba(255,255,255,1)" : "rgba(253,224,71,1)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      sunRayGrad = g;
    };

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSunRayGrad();
    };
    syncCanvasSize();

    // Pre-rendered offscreen glow sprites (zero per-frame createRadialGradient in hot loops)
    const goldGlow = createGlowSprite("rgba(254,240,138,0.96)", "rgba(249,115,22,0.38)", "rgba(249,115,22,0)", 64);
    const cyanGlow = createGlowSprite("rgba(186,230,253,0.95)", "rgba(56,189,248,0.36)", "rgba(56,189,248,0)", 64);
    const roseFlash = createGlowSprite("rgba(251,113,133,0.85)", "rgba(244,63,94,0.28)", "rgba(244,63,94,0)", 96);
    const violetFlash = createGlowSprite("rgba(232,121,249,0.85)", "rgba(168,85,247,0.28)", "rgba(168,85,247,0)", 96);
    const emeraldFlash = createGlowSprite("rgba(110,231,183,0.85)", "rgba(16,185,129,0.26)", "rgba(16,185,129,0)", 96);
    const flashSprites = [goldGlow, roseFlash, cyanGlow, violetFlash, emeraldFlash];

    const snowGlow = createGlowSprite("rgba(255,255,255,0.96)", "rgba(224,242,254,0.48)", "rgba(186,230,253,0)", 48);
    const roseGlow = createGlowSprite("rgba(251,207,232,0.88)", "rgba(244,114,182,0.3)", "rgba(244,114,182,0)", 64);
    const violetFog = createGlowSprite("rgba(192,132,252,0.3)", "rgba(147,51,234,0.12)", "rgba(147,51,234,0)", 128);
    const orangeGlow = createGlowSprite("rgba(254,240,138,0.95)", "rgba(249,115,22,0.46)", "rgba(249,115,22,0)", 64);
    const allSprites = [
      goldGlow,
      cyanGlow,
      roseFlash,
      violetFlash,
      emeraldFlash,
      snowGlow,
      roseGlow,
      violetFog,
      orangeGlow,
    ];

    // Normalized starry night constellation field (with crisp 4-point cross-stars)
    const starCount = width < 640 ? 52 : 96;
    const stars: StarDot[] = Array.from({ length: starCount }, (_, idx) => ({
      nx: Math.random(),
      ny: Math.random(),
      r: 0.65 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.014 + Math.random() * 0.032,
      isCross: idx % 11 === 0,
    }));

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: SkyFlash[] = [];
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
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(r * 0.28, -r * 0.78);
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(-r * 0.28, -r * 0.78);
        ctx.stroke();
      }
      ctx.fillStyle = "#BAE6FD";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawHeart = (x: number, y: number, s: number, rot: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha * 0.62;
      ctx.drawImage(roseGlow, x - s * 1.5, y - s * 1.2, s * 3.0, s * 3.0);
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
      ctx.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(flip)));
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
      ctx.scale(1, 0.48 + 0.52 * Math.abs(Math.cos(flip)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.85, 0, 0, s);
      ctx.quadraticCurveTo(-s * 0.85, 0, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.52)";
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
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, s * 0.12, s * 0.17, s * 0.32, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawKhomLoi = (x: number, y: number, s: number, sway: number, flicker: number, alpha: number) => {
      const haloSize = s * 4.8;
      ctx.globalAlpha = 0.64 * alpha * flicker;
      ctx.drawImage(goldGlow, x - haloSize / 2, y - haloSize / 2, haloSize, haloSize);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway * 0.08);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FDE68A";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = Math.max(0.85, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, -s * 0.4);
      ctx.quadraticCurveTo(0, -s * 1.2, s * 0.62, -s * 0.4);
      ctx.lineTo(s * 0.42, s * 0.72);
      ctx.lineTo(-s * 0.42, s * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, s * 0.44, s * 0.26 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawBat = (x: number, y: number, s: number, flapPhase: number, alpha: number) => {
      const wingY = Math.sin(flapPhase) * s * 0.56;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#1E1038";
      ctx.strokeStyle = "rgba(192, 132, 252, 0.62)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 0.6, -s * 0.6 + wingY, -s * 1.38, wingY * 0.8);
      ctx.quadraticCurveTo(-s * 0.7, s * 0.25, -s * 0.25, s * 0.35);
      ctx.lineTo(0, s * 0.22);
      ctx.lineTo(s * 0.25, s * 0.35);
      ctx.quadraticCurveTo(s * 0.7, s * 0.25, s * 1.38, wingY * 0.8);
      ctx.quadraticCurveTo(s * 0.6, -s * 0.6 + wingY, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // Grand Gala 4-type Firework Shell Detonation + Sky Illumination Flash (strictly outside central h2 band!)
    const explodeBurst = (
      cx: number,
      cy: number,
      paletteIdx: number,
      style: 0 | 1 | 2 | 3
    ) => {
      if (sparks.length > 560) return;

      const palette = FIREWORK_PALETTES[paletteIdx % FIREWORK_PALETTES.length];
      const isMobile = width < 640;
      const isCompact = width < 1024;
      const speedMul = isMobile ? 0.58 : isCompact ? 0.72 : 1;

      // Atmospheric sky illumination halo when shell bursts (strictly capped)
      if (flashes.length >= 12) flashes.shift();
      flashes.push({
        x: cx,
        y: cy,
        radius: isMobile ? 78 : isCompact ? 110 : 145,
        alpha: 0.58,
        spriteIdx: paletteIdx % flashSprites.length,
      });

      const count =
        style === 3
          ? isCompact
            ? 24
            : 34 // Palm bold fronds
          : style === 1
            ? isCompact
              ? 36
              : 58 // Golden brocade weeping willow
            : isCompact
              ? 44
              : 74; // Chrysanthemum / Double Ring

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.1;
        const speedBase =
          style === 3
            ? (3.2 + Math.random() * 1.8) * speedMul
            : style === 1
              ? (2.6 + Math.random() * 2.5) * speedMul
              : (2.2 + Math.random() * 3.3) * speedMul;
        const speed = i % 3 === 0 && style !== 3 ? speedBase * 0.56 : speedBase;

        const isWillow = style === 1;
        const color = isWillow ? (i % 3 === 0 ? "#FEF08A" : "#F59E0B") : palette[i % palette.length];
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (style === 3 ? 0.6 : 0),
          color,
          endColor: palette[2],
          radius: style === 3 ? 3.0 : isWillow ? 2.4 : i % 2 === 0 ? 2.6 : 1.9,
          alpha: 1,
          decay: isWillow ? 0.0062 + Math.random() * 0.0025 : 0.0082 + Math.random() * 0.0038,
          gravity: isWillow ? 0.056 : style === 3 ? 0.048 : 0.032,
          drag: isWillow ? 0.97 : 0.96,
          twinklePhase: Math.random() * Math.PI * 2,
          crackle: isWillow || style === 2,
          trail: [{ x: cx, y: cy }],
        });
      }

      // Luminous inner pistil ring for Chrysanthemum & Saturn Ring shells
      if (style === 0 || style === 2) {
        const innerCount = isCompact ? 16 : 26;
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount;
          const speed = (1.2 + Math.random() * 0.65) * speedMul;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: palette[2],
            endColor: "#FFFFFF",
            radius: 2.1,
            alpha: 1,
            decay: 0.011,
            gravity: 0.024,
            drag: 0.955,
            twinklePhase: Math.random() * Math.PI * 2,
            crackle: false,
            trail: [{ x: cx, y: cy }],
          });
        }
      }
    };

    const spawnRocket = (preferredZone?: "leftHigh" | "leftMid" | "rightHigh" | "rightMid") => {
      const isCompact = width < 1024;
      const zones = ["leftHigh", "leftMid", "rightHigh", "rightMid"] as const;
      const zone = preferredZone ?? zones[Math.floor(Math.random() * zones.length)];

      // Strictly frame outer left/right sky curtains outside the central heading text band!
      let startX = width * 0.07;
      let targetY = Math.max(255, height * 0.32);

      if (zone === "leftHigh") {
        startX = width * (0.04 + Math.random() * 0.06);
        targetY = isCompact
          ? Math.max(250, height * (0.31 + Math.random() * 0.1))
          : height * (0.14 + Math.random() * 0.14);
      } else if (zone === "leftMid") {
        startX = width * (0.04 + Math.random() * 0.06);
        targetY = Math.max(310, height * (0.38 + Math.random() * 0.14));
      } else if (zone === "rightHigh") {
        startX = width * (0.9 + Math.random() * 0.06);
        targetY = isCompact
          ? Math.max(250, height * (0.31 + Math.random() * 0.1))
          : height * (0.14 + Math.random() * 0.14);
      } else {
        startX = width * (0.9 + Math.random() * 0.06);
        targetY = Math.max(310, height * (0.38 + Math.random() * 0.14));
      }

      const startY = height * 0.9;
      const exactVy = -(Math.max(120, startY - targetY) * (1 - 0.985) + 2.35 + Math.random() * 0.55);
      const pIdx = Math.floor(Math.random() * FIREWORK_PALETTES.length);
      const style = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
      rockets.push({
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * 0.45,
        vy: exactVy,
        targetY,
        palette: FIREWORK_PALETTES[pIdx],
        style,
        trail: [],
      });
    };

    const seedThemeItems = () => {
      items.length = 0;
      ripples.length = 0;
      const budget = width < 640 ? 0.6 : 1;

      if (themeId === "newyear") {
        const bokehCount = Math.round(30 * budget);
        for (let i = 0; i < bokehCount; i++) {
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -(0.28 + Math.random() * 0.45),
            size: 2.8 + Math.random() * 5.2,
            rot: 0,
            rotSpeed: 0,
            swayAmp: 0.35,
            swaySpeed: 0.015,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: i % 2,
            color: i % 2 === 0 ? "#FDE047" : "#38BDF8",
            alpha: 0.28 + Math.random() * 0.38,
          });
        }
        const isCompact = width < 1024;
        const highY = isCompact ? Math.max(255, height * 0.32) : height * 0.21;
        explodeBurst(width * 0.07, highY, 1, 2);
        explodeBurst(width * 0.93, Math.max(highY - 12, isCompact ? 250 : height * 0.19), 0, 1);
        explodeBurst(width * 0.08, Math.max(310, height * 0.43), 2, 0);
        explodeBurst(width * 0.92, Math.max(310, height * 0.41), 3, 3);
      } else if (themeId === "christmas") {
        const count = Math.round(68 * budget);
        for (let i = 0; i < count; i++) {
          const depth = i % 3;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0.18 + depth * 0.16,
            vy: 0.42 + depth * 0.52 + Math.random() * 0.3,
            size: depth === 0 ? 3.5 + Math.random() * 2.5 : depth === 1 ? 6.5 + Math.random() * 3.5 : 10.5 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.022,
            swayAmp: 0.42 + depth * 0.32,
            swaySpeed: 0.014 + Math.random() * 0.014,
            phase: Math.random() * Math.PI * 2,
            depth,
            kind: depth === 2 ? 1 : 0,
            color: "#FFFFFF",
            alpha: depth === 0 ? 0.54 : depth === 1 ? 0.76 : 0.95,
          });
        }
      } else if (themeId === "cny") {
        const count = Math.round(46 * budget);
        for (let i = 0; i < count; i++) {
          const isEmber = i % 2 === 0;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: isEmber ? (Math.random() - 0.5) * 0.28 : 0.45 + Math.random() * 0.5,
            vy: isEmber ? -(0.34 + Math.random() * 0.5) : 0.5 + Math.random() * 0.55,
            size: isEmber ? 3 + Math.random() * 4.2 : 6.5 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            swayAmp: 0.62,
            swaySpeed: 0.02,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: isEmber ? 0 : i % 4 === 1 ? 1 : 2,
            color: isEmber ? "#F59E0B" : i % 3 === 0 ? "#F43F5E" : "#FB7185",
            alpha: isEmber ? 0.64 : 0.84,
          });
        }
      } else if (themeId === "valentine") {
        const count = Math.round(48 * budget);
        for (let i = 0; i < count; i++) {
          const isBokeh = i % 3 === 0;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: isBokeh ? (Math.random() - 0.5) * 0.22 : 0.35 + Math.random() * 0.5,
            vy: isBokeh ? -(0.32 + Math.random() * 0.42) : 0.48 + Math.random() * 0.58,
            size: isBokeh ? 10 + Math.random() * 10 : 6.5 + Math.random() * 5.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.035,
            swayAmp: 0.72,
            swaySpeed: 0.022,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind: isBokeh ? 0 : 1,
            color: i % 3 === 0 ? "#EC4899" : i % 3 === 1 ? "#FB7185" : "#F472B6",
            alpha: isBokeh ? 0.44 : 0.8,
          });
        }
      } else if (themeId === "songkran") {
        const count = Math.round(50 * budget);
        for (let i = 0; i < count; i++) {
          const kind = i % 3;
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
        const batCount = Math.round(10 * budget);
        const wispCount = Math.round(18 * budget);
        const fogCount = Math.round(8 * budget);
        const total = batCount + wispCount + fogCount;
        for (let i = 0; i < total; i++) {
          const kind = i < batCount ? 0 : i < batCount + wispCount ? 1 : 2;
          items.push({
            x: Math.random() * width,
            y: kind === 0 ? height * (0.14 + Math.random() * 0.42) : kind === 2 ? height * (0.72 + Math.random() * 0.22) : Math.random() * height,
            vx: kind === 0 ? (i % 2 === 0 ? 1.25 : -1.25) * (0.8 + Math.random() * 0.55) : kind === 2 ? 0.32 + Math.random() * 0.3 : (Math.random() - 0.5) * 0.28,
            vy: kind === 0 ? (Math.random() - 0.5) * 0.2 : kind === 1 ? -(0.34 + Math.random() * 0.48) : 0,
            size: kind === 0 ? 11 + Math.random() * 7 : kind === 1 ? 4 + Math.random() * 4 : 100 + Math.random() * 75,
            rot: 0,
            rotSpeed: 0,
            swayAmp: kind === 0 ? 0.38 : 0.55,
            swaySpeed: kind === 0 ? 0.15 : 0.02,
            phase: Math.random() * Math.PI * 2,
            depth: i % 3,
            kind,
            color: "#F97316",
            alpha: kind === 0 ? 0.9 : kind === 1 ? 0.84 : 0.58,
          });
        }
      } else if (themeId === "loykrathong") {
        // Lush Chiang Mai Yi Peng multi-depth sky lanterns + golden fireflies
        const lanternCount = Math.round(34 * budget);
        const fireflyCount = Math.round(18 * budget);
        for (let i = 0; i < lanternCount + fireflyCount; i++) {
          const isLantern = i < lanternCount;
          const depth = i % 3;
          items.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.22,
            vy: isLantern ? -(0.28 + depth * 0.22 + Math.random() * 0.16) : -(0.18 + Math.random() * 0.32),
            size: isLantern ? (depth === 0 ? 5.5 : depth === 1 ? 9.5 : 15) : 2.8 + Math.random() * 3,
            rot: 0,
            rotSpeed: 0,
            swayAmp: 0.36 + depth * 0.22,
            swaySpeed: 0.017 + Math.random() * 0.01,
            phase: Math.random() * Math.PI * 2,
            depth,
            kind: isLantern ? 0 : 1,
            color: "#FBBF24",
            alpha: isLantern ? (depth === 0 ? 0.58 : depth === 1 ? 0.82 : 0.96) : 0.8,
          });
        }
      } else {
        const leafPalette = ["#10B981", "#65A30D", "#D97706", "#F59E0B", "#0D9488", "#EA580C"];
        const count = Math.round(48 * budget);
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
            alpha: isMote ? 0.58 : 0.8,
          });
        }
      }
    };

    seedThemeItems();

    const drawFrame = (now: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Nocturnal twinkling starfield with luminous 4-point cross-stars
      if (themeId === "newyear" || themeId === "loykrathong" || themeId === "halloween") {
        for (const s of stars) {
          s.phase += s.speed * dt;
          const a = 0.22 + 0.76 * (0.5 + 0.5 * Math.sin(s.phase));
          const sx = s.nx * width;
          const sy = s.ny * height * 0.74;
          ctx.globalAlpha = a;
          ctx.fillStyle = themeId === "halloween" ? "#E9D5FF" : "#FEF9C3";
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
          if (s.isCross && a > 0.55) {
            ctx.strokeStyle = themeId === "halloween" ? "#E9D5FF" : "#FFFFFF";
            ctx.lineWidth = 0.8;
            const arm = s.r * 3.8;
            ctx.beginPath();
            ctx.moveTo(sx - arm, sy);
            ctx.lineTo(sx + arm, sy);
            ctx.moveTo(sx, sy - arm);
            ctx.lineTo(sx, sy + arm);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      // Volumetric sunlit diagonal rays for default & songkran (using cached gradient — zero per-frame allocs)
      if ((themeId === "default" || themeId === "songkran") && sunRayGrad) {
        const rayAlpha = (0.11 + 0.035 * Math.sin(now * 0.0008)) * (themeId === "songkran" ? 2.2 : 2.0);
        ctx.save();
        ctx.globalAlpha = rayAlpha;
        ctx.fillStyle = sunRayGrad;
        for (let i = 0; i < 3; i++) {
          const rx = width * (0.08 + i * 0.36);
          ctx.save();
          ctx.translate(rx, 0);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(170, 0);
          ctx.lineTo(390, height * 0.9);
          ctx.lineTo(145, height * 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // New Year Grand Gala Fireworks + Atmospheric Sky Flash + Waterfront Shimmer Reflection
      if (themeId === "newyear") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const riverH = width < 640 ? 38 : 55;

        // 1. Atmospheric sky flashes & matching live colored waterfront reflections
        for (let i = flashes.length - 1; i >= 0; i--) {
          const fl = flashes[i];
          fl.alpha -= 0.022 * dt;
          if (fl.alpha <= 0.02) {
            flashes.splice(i, 1);
            continue;
          }
          const spr = flashSprites[fl.spriteIdx];
          ctx.globalAlpha = fl.alpha * 0.65;
          ctx.drawImage(spr, fl.x - fl.radius, fl.y - fl.radius, fl.radius * 2, fl.radius * 2);

          // Mirror shimmering firework glow strictly onto the bottom river reflection strip
          ctx.globalAlpha = fl.alpha * 0.42;
          ctx.drawImage(spr, fl.x - fl.radius * 0.75, height - riverH, fl.radius * 1.5, riverH + 8);
        }

        // 2. Ascending rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 14) r.trail.shift();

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
            ctx.globalAlpha = 0.8;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.fillStyle = "#FEF9C3";
          ctx.globalAlpha = 0.96;
          ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy > -2.1) {
            const pIdx = FIREWORK_PALETTES.indexOf(r.palette);
            explodeBurst(r.x, r.y, pIdx >= 0 ? pIdx : 0, r.style);
            rockets.splice(i, 1);
          }
        }

        // 3. Curved multi-segment comet spark trails + crackle glitter tips
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.vx *= Math.pow(s.drag, dt);
          s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.alpha -= s.decay * dt;

          if (s.alpha <= 0.03) {
            sparks.splice(i, 1);
            continue;
          }

          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 6) s.trail.shift();

          const flicker = s.crackle && s.alpha < 0.5
            ? Math.sin(now * 0.055 + s.twinklePhase * 4) > 0
              ? 1
              : 0.25
            : 0.78 + 0.22 * Math.sin(now * 0.022 + s.twinklePhase);
          const a = Math.max(0, Math.min(1, s.alpha * flicker));
          const strokeCol = s.alpha < 0.38 ? s.endColor : s.color;

          if (s.trail.length > 1) {
            // Soft outer comet bloom
            ctx.beginPath();
            ctx.moveTo(s.trail[0].x, s.trail[0].y);
            for (let j = 1; j < s.trail.length; j++) {
              ctx.lineTo(s.trail[j].x, s.trail[j].y);
            }
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = s.radius * 2.5;
            ctx.lineCap = "round";
            ctx.globalAlpha = a * 0.24;
            ctx.stroke();

            // Crisp luminous comet core arc
            ctx.lineWidth = s.radius;
            ctx.globalAlpha = a * 0.94;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha = a * 0.92;
          ctx.arc(s.x, s.y, s.radius * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Songkran concentric water ripples
      if (themeId === "songkran") {
        if (!reducedMotion && ripples.length < 8 && Math.random() < 0.04 * dt) {
          ripples.push({
            x: width * (0.06 + Math.random() * 0.88),
            y: height * (0.78 + Math.random() * 0.16),
            r: 4,
            maxR: 40 + Math.random() * 44,
            alpha: 0.6,
          });
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 0.65 * dt;
          rp.alpha = Math.max(0, 0.6 * (1 - rp.r / rp.maxR));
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

      // Theme-specific ambient particles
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
            s.vx *= s.drag;
            s.vy = s.vy * s.drag + s.gravity;
            s.x += s.vx;
            s.y += s.vy;
            s.trail.push({ x: s.x, y: s.y });
            if (s.trail.length > 6) s.trail.shift();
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

      if (themeId === "newyear" && now - lastLaunch > 560 && rockets.length < 4 && sparks.length < 420) {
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
          for (const pt of s.trail) {
            pt.x *= sx;
            pt.y *= sy;
          }
        }
        for (const r of rockets) {
          r.x *= sx;
          r.y *= sy;
          r.targetY *= sy;
          for (const pt of r.trail) {
            pt.x *= sx;
            pt.y *= sy;
          }
        }
        for (const fl of flashes) {
          fl.x *= sx;
          fl.y *= sy;
        }
        for (const rp of ripples) {
          rp.x *= sx;
          rp.y *= sy;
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
          const isCompact = width < 1024;
          const highY = isCompact ? Math.max(255, height * 0.32) : height * 0.21;
          explodeBurst(width * 0.07, highY, 1, 2);
          explodeBurst(width * 0.93, Math.max(highY - 12, isCompact ? 250 : height * 0.19), 0, 1);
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
      for (const sp of allSprites) {
        sp.width = 0;
        sp.height = 0;
      }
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
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-80 sm:top-[68px] sm:px-6">
          <svg viewBox="0 0 210 78" className="h-14 w-32 sm:h-20 sm:w-48" aria-hidden="true">
            <path d="M0 4 Q80 54 198 14" fill="none" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 4" />
            <path d="M0 14 Q94 64 180 28" fill="none" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.2" />
            {[32, 78, 126, 172].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={[20, 34, 32, 20][idx]} r="7" fill="#FDE047" opacity="0.22" />
                <circle cx={x} cy={[20, 34, 32, 20][idx]} r="3.2" fill={["#FDE047", "#FB7185", "#38BDF8", "#FDE047"][idx]} />
              </g>
            ))}
          </svg>
          <svg viewBox="0 0 210 78" className="h-14 w-32 sm:h-20 sm:w-48" aria-hidden="true">
            <path d="M12 14 Q130 54 210 4" fill="none" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 4" />
            <path d="M30 28 Q116 64 210 14" fill="none" stroke="#C084FC" strokeOpacity="0.45" strokeWidth="1.2" />
            {[38, 84, 132, 178].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={[20, 32, 34, 20][idx]} r="7" fill="#FDE047" opacity="0.22" />
                <circle cx={x} cy={[20, 32, 34, 20][idx]} r="3.2" fill={["#38BDF8", "#FDE047", "#C084FC", "#FDE047"][idx]} />
              </g>
            ))}
          </svg>
        </div>
      );

    case "christmas":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-0 opacity-92 sm:top-[68px]">
          <svg viewBox="0 0 240 90" className="h-16 w-36 sm:h-22 sm:w-60" aria-hidden="true">
            <path d="M0 7 Q86 62 226 10" fill="none" stroke="#047857" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
            <path d="M0 7 Q86 62 226 10" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="8 6" />
            {[38, 86, 136, 186].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={[28, 42, 38, 22][i]} r="8.5" fill="#FDE047" opacity="0.44" />
                <circle cx={x} cy={[28, 42, 38, 22][i]} r="3.6" fill={i % 2 === 0 ? "#F59E0B" : "#EF4444"} />
              </g>
            ))}
          </svg>
          <svg viewBox="0 0 240 90" className="h-16 w-36 sm:h-22 sm:w-60" aria-hidden="true">
            <path d="M14 10 Q154 62 240 7" fill="none" stroke="#047857" strokeWidth="10" strokeLinecap="round" opacity="0.88" />
            <path d="M14 10 Q154 62 240 7" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="8 6" />
            {[54, 104, 154, 202].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={[22, 38, 42, 28][i]} r="8.5" fill="#FDE047" opacity="0.44" />
                <circle cx={x} cy={[22, 38, 42, 28][i]} r="3.6" fill={i % 2 === 0 ? "#EF4444" : "#F59E0B"} />
              </g>
            ))}
          </svg>
        </div>
      );

    case "cny":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-94 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 130 160" className="seasonal-lantern-sway h-26 w-20 sm:h-36 sm:w-30" aria-hidden="true">
            <defs>
              <radialGradient id="cnyLanternHaloL" cx="50%" cy="42%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.68" />
                <stop offset="55%" stopColor="#FB923C" stopOpacity="0.24" />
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
          <svg
            viewBox="0 0 130 160"
            style={{ animationDelay: "-2.6s" }}
            className="seasonal-lantern-sway h-26 w-20 sm:h-36 sm:w-30"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="cnyLanternHaloR" cx="50%" cy="42%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.68" />
                <stop offset="55%" stopColor="#FB923C" stopOpacity="0.24" />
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
          <svg viewBox="0 0 140 140" className="h-22 w-22 opacity-42 sm:h-30 sm:w-30" aria-hidden="true">
            <path
              d="M0 0 L130 22 M0 0 L108 66 M0 0 L68 108 M0 0 L22 130 M32 5 Q24 24 5 32 M64 11 Q48 48 11 64 M98 16 Q72 72 16 98"
              fill="none"
              stroke="#E9D5FF"
              strokeWidth="1.4"
            />
          </svg>
          <svg viewBox="0 0 160 160" className="h-24 w-24 sm:h-34 sm:w-34" aria-hidden="true">
            <defs>
              <radialGradient id="hwMoonAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.96" />
                <stop offset="44%" stopColor="#FDE047" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="80" r="76" fill="url(#hwMoonAura)" />
            <circle cx="80" cy="80" r="37" fill="#FEF9C3" />
            <circle cx="67" cy="70" r="6" fill="#FDE68A" opacity="0.65" />
            <circle cx="94" cy="90" r="8.5" fill="#FDE68A" opacity="0.58" />
          </svg>
        </div>
      );

    case "loykrathong":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-end px-4 sm:top-[68px] sm:px-12">
          <svg viewBox="0 0 170 170" className="h-26 w-26 sm:h-38 sm:w-38" aria-hidden="true">
            <defs>
              <radialGradient id="lkMoonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.96" />
                <stop offset="38%" stopColor="#FDE68A" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="85" cy="85" r="82" fill="url(#lkMoonGlow)" />
            <circle cx="85" cy="85" r="36" fill="#FFFBEB" />
          </svg>
        </div>
      );

    case "songkran":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-90 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 190 96" className="h-16 w-32 sm:h-22 sm:w-46" aria-hidden="true">
            <path d="M0 6 Q64 36 150 12" fill="none" stroke="#15803D" strokeWidth="3" />
            {[30, 56, 82, 108, 134].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={20 + (idx % 2) * 14} r="6.8" fill="#FACC15" stroke="#D97706" strokeWidth="0.9" />
                <circle cx={x + 4} cy={34 + (idx % 2) * 10} r="5.2" fill="#FDE047" />
              </g>
            ))}
          </svg>
          <svg viewBox="0 0 190 96" className="h-16 w-32 sm:h-22 sm:w-46" aria-hidden="true">
            <path d="M40 12 Q126 36 190 6" fill="none" stroke="#15803D" strokeWidth="3" />
            {[56, 82, 108, 134, 160].map((x, idx) => (
              <g key={x}>
                <circle cx={x} cy={20 + (idx % 2) * 14} r="6.8" fill="#FACC15" stroke="#D97706" strokeWidth="0.9" />
                <circle cx={x - 4} cy={34 + (idx % 2) * 10} r="5.2" fill="#FDE047" />
              </g>
            ))}
          </svg>
        </div>
      );

    case "valentine":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-3 opacity-82 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 180 76" className="h-14 w-30 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M0 6 Q72 50 168 14" fill="none" stroke="#F472B6" strokeWidth="1.8" strokeDasharray="4 4" />
            <path d="M58 31 C58 31 48 24 48 18 C48 14 51 12 54 12 C56 12 57.5 13.2 58 14.5 C58.5 13.2 60 12 62 12 C65 12 68 14 68 18 C68 24 58 31 58 31 Z" fill="#EC4899" />
            <path d="M116 28 C116 28 108 22 108 17 C108 14 110 12 113 12 C114.5 12 115.6 13 116 14 C116.4 13 117.5 12 119 12 C122 12 124 14 124 17 C124 22 116 28 116 28 Z" fill="#FB7185" />
          </svg>
          <svg viewBox="0 0 180 76" className="h-14 w-30 sm:h-18 sm:w-44" aria-hidden="true">
            <path d="M12 14 Q108 50 180 6" fill="none" stroke="#F472B6" strokeWidth="1.8" strokeDasharray="4 4" />
            <path d="M64 28 C64 28 56 22 56 17 C56 14 58 12 61 12 C62.5 12 63.6 13 64 14 C64.4 13 65.5 12 67 12 C70 12 72 14 72 17 C72 22 64 28 64 28 Z" fill="#FB7185" />
            <path d="M122 31 C122 31 112 24 112 18 C112 14 115 12 118 12 C120 12 121.5 13.2 122 14.5 C122.5 13.2 124 12 126 12 C129 12 132 14 132 18 C132 24 122 31 122 31 Z" fill="#EC4899" />
          </svg>
        </div>
      );

    case "default":
      return (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-between px-2 opacity-75 sm:top-[68px] sm:px-8">
          <svg viewBox="0 0 180 86" className="h-16 w-32 sm:h-20 sm:w-44" aria-hidden="true">
            <path d="M0 8 Q64 34 146 16" fill="none" stroke="#0D9488" strokeWidth="2.4" />
            <ellipse cx="42" cy="21" rx="13" ry="6.2" fill="#34D399" transform="rotate(-18 42 21)" />
            <ellipse cx="82" cy="27" rx="14" ry="6.5" fill="#10B981" transform="rotate(14 82 27)" />
            <ellipse cx="122" cy="20" rx="12" ry="5.8" fill="#F59E0B" transform="rotate(-12 122 20)" />
          </svg>
          <svg viewBox="0 0 180 86" className="h-16 w-32 sm:h-20 sm:w-44" aria-hidden="true">
            <path d="M34 16 Q116 34 180 8" fill="none" stroke="#0D9488" strokeWidth="2.4" />
            <ellipse cx="58" cy="20" rx="12" ry="5.8" fill="#F59E0B" transform="rotate(12 58 20)" />
            <ellipse cx="98" cy="27" rx="14" ry="6.5" fill="#10B981" transform="rotate(-14 98 27)" />
            <ellipse cx="138" cy="21" rx="13" ry="6.2" fill="#34D399" transform="rotate(18 138 21)" />
          </svg>
        </div>
      );
  }
}

/**
 * 3-Plane Cinematic Responsive Horizon:
 * - Far atmospheric silhouette ridge + Midground full-width scenic panorama (`preserveAspectRatio="none"`)
 * - Edge-anchored responsive foreground focal silhouettes (`sm:pr-64` switcher safe-zone)
 * - Every <svg> declares strictly self-contained unique <defs> IDs.
 */
function BottomSeasonalHorizon({ themeId }: { themeId: FestiveThemeId }) {
  switch (themeId) {
    case "newyear":
      return (
        <div className="relative w-full">
          {/* 3-Plane Makoto Shinkai Anime 3D Metropolis, Backlit Horizon Clouds, Searchlights & Bridge */}
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="block h-36 w-full sm:h-52" aria-hidden="true">
            <defs>
              <linearGradient id="nyCityHaze" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.56" />
                <stop offset="35%" stopColor="#C084FC" stopOpacity="0.32" />
                <stop offset="68%" stopColor="#F472B6" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#05081A" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="nySearchBeam" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#A5B4FC" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#E0E7FF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="nyCloudGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="nyFarFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="nyFarSide" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A2766" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#111333" stopOpacity="0.98" />
              </linearGradient>
              <linearGradient id="nyRiverBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A2569" stopOpacity="0.96" />
                <stop offset="48%" stopColor="#13163D" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#050818" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="nyWaterBounceA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="nyWaterBounceB" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="nyWaterBounceC" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F472B6" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Full-Width Twilight Anime Horizon Glow */}
            <rect x="0" y="28" width="1440" height="136" fill="url(#nyCityHaze)" />

            {/* Sweeping New Year Celebration Searchlights (Exact symmetric emitter pivot) */}
            <g className="anime-searchlight-a">
              <polygon points="340,162 298,0 382,0" fill="url(#nySearchBeam)" />
            </g>
            <g className="anime-searchlight-b">
              <polygon points="1090,162 1048,0 1132,0" fill="url(#nySearchBeam)" />
            </g>
            <g className="anime-searchlight-b" style={{ animationDelay: "-4.5s" }}>
              <polygon points="620,162 588,0 652,0" fill="url(#nySearchBeam)" opacity="0.7" />
            </g>

            {/* Soft Backlit Anime Horizon Cloud Silhouettes */}
            <path
              d="M0 132 Q90 96 185 112 Q265 82 370 108 Q465 92 560 118 Q680 78 800 112 Q910 88 1030 110 Q1145 84 1265 112 Q1360 94 1440 120 V164 H0 Z"
              fill="url(#nyCloudGrad)"
            />

            {/* 3D Distant City Towers (Lit Front + Shaded 3D Perspective Side Faces across full 1440px) */}
            {[
              { x: 24, w: 46, sw: 14, y: 108 },
              { x: 118, w: 54, sw: 16, y: 92 },
              { x: 214, w: 44, sw: 14, y: 114 },
              { x: 312, w: 58, sw: 16, y: 98 },
              { x: 408, w: 46, sw: 14, y: 118 },
              { x: 540, w: 52, sw: 16, y: 82 },
              { x: 608, w: 44, sw: 14, y: 66 },
              { x: 682, w: 56, sw: 16, y: 96 },
              { x: 778, w: 48, sw: 14, y: 108 },
              { x: 856, w: 54, sw: 16, y: 88 },
              { x: 1018, w: 52, sw: 16, y: 96 },
              { x: 1106, w: 58, sw: 16, y: 80 },
              { x: 1208, w: 48, sw: 14, y: 102 },
              { x: 1296, w: 54, sw: 16, y: 92 },
              { x: 1384, w: 46, sw: 12, y: 112 },
            ].map((t, idx) => {
              const isRightHalf = t.x >= 720;
              const sidePts = isRightHalf
                ? `${t.x},162 ${t.x},${t.y} ${t.x - t.sw},${t.y + 6} ${t.x - t.sw},162`
                : `${t.x + t.w},162 ${t.x + t.w},${t.y} ${t.x + t.w + t.sw},${t.y + 6} ${t.x + t.w + t.sw},162`;
              const edgeX = isRightHalf ? t.x : t.x + t.w;
              return (
                <g key={idx}>
                  <polygon
                    points={`${t.x},162 ${t.x},${t.y} ${t.x + t.w},${t.y} ${t.x + t.w},162`}
                    fill="url(#nyFarFront)"
                  />
                  <polygon points={sidePts} fill="url(#nyFarSide)" />
                  <line x1={t.x} y1={t.y} x2={t.x + t.w} y2={t.y} stroke="#A5B4FC" strokeOpacity="0.58" strokeWidth="1.2" />
                  <line x1={edgeX} y1={t.y} x2={edgeX} y2={162} stroke="#818CF8" strokeOpacity="0.34" strokeWidth="1" />
                  <rect x={t.x + 8} y={t.y + 12} width={t.w - 16} height="2.4" fill="#FEF08A" opacity="0.48" />
                  <rect x={t.x + 12} y={t.y + 22} width={t.w - 22} height="2.2" fill="#7DD3FC" opacity="0.42" />
                  {t.y < 100 && <rect x={t.x + 6} y={t.y + 34} width={t.w - 14} height="2.2" fill="#FDE047" opacity="0.38" />}
                </g>
              );
            })}

            {/* Illuminated Suspension Bridge: True Catenary Cables, Hangers, Towers & Deck */}
            <line x1="240" y1="146" x2="1200" y2="146" stroke="#475569" strokeWidth="3.8" />
            <line x1="240" y1="144" x2="1200" y2="144" stroke="#FEF08A" strokeOpacity="0.72" strokeWidth="1.4" strokeDasharray="7 9" />
            <line x1="480" y1="84" x2="480" y2="162" stroke="#475569" strokeWidth="6.5" />
            <line x1="478" y1="84" x2="478" y2="162" stroke="#E2E8F0" strokeOpacity="0.52" strokeWidth="1.3" />
            <line x1="960" y1="84" x2="960" y2="162" stroke="#475569" strokeWidth="6.5" />
            <line x1="958" y1="84" x2="958" y2="162" stroke="#E2E8F0" strokeOpacity="0.52" strokeWidth="1.3" />
            <line x1="560" y1="102" x2="560" y2="146" stroke="#FBBF24" strokeOpacity="0.42" strokeWidth="1" />
            <line x1="640" y1="112" x2="640" y2="146" stroke="#FBBF24" strokeOpacity="0.42" strokeWidth="1" />
            <line x1="720" y1="116" x2="720" y2="146" stroke="#FBBF24" strokeOpacity="0.42" strokeWidth="1" />
            <line x1="800" y1="112" x2="800" y2="146" stroke="#FBBF24" strokeOpacity="0.42" strokeWidth="1" />
            <line x1="880" y1="102" x2="880" y2="146" stroke="#FBBF24" strokeOpacity="0.42" strokeWidth="1" />
            <path d="M240 146 Q380 136 480 84 Q720 148 960 84 Q1060 136 1200 146" fill="none" stroke="#FBBF24" strokeOpacity="0.74" strokeWidth="2.4" />
            <circle cx="480" cy="84" r="3.2" fill="#FEF08A" className="anime-beacon-pulse" />
            <circle cx="960" cy="84" r="3.2" fill="#FEF08A" className="anime-beacon-pulse" />

            {/* Waterfront Anime River Surface & Vertical Neon Reflections */}
            <rect x="0" y="162" width="1440" height="58" fill="url(#nyRiverBg)" />
            <line x1="0" y1="162.5" x2="1440" y2="162.5" stroke="#BAE6FD" strokeOpacity="0.62" strokeWidth="1.5" />
            {/* Vertical blurred neon light columns reflecting on water */}
            <rect x="86" y="163" width="38" height="44" fill="url(#nyWaterBounceB)" />
            <rect x="172" y="163" width="54" height="50" fill="url(#nyWaterBounceA)" />
            <rect x="468" y="163" width="24" height="42" fill="url(#nyWaterBounceA)" />
            <rect x="608" y="163" width="36" height="40" fill="url(#nyWaterBounceC)" />
            <rect x="948" y="163" width="24" height="42" fill="url(#nyWaterBounceA)" />
            <rect x="1210" y="163" width="46" height="48" fill="url(#nyWaterBounceC)" />
            <rect x="1308" y="163" width="40" height="44" fill="url(#nyWaterBounceB)" />
            {/* Animated shimmering horizontal river highlights */}
            <g className="anime-water-shimmer">
              <path
                d="M64 174 H210 M98 186 H244 M134 198 H222 M390 180 H560 M635 172 H810 M890 188 H1080 M1155 176 H1345 M1205 190 H1380"
                stroke="#FEF08A"
                strokeOpacity="0.56"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M110 179 H188 M450 194 H540 M710 184 H790 M1180 182 H1270"
                stroke="#7DD3FC"
                strokeOpacity="0.48"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </svg>

          {/* Foreground 3D Perspective Anime Skyscraper Clusters seated flush on shoreline (y=162 => 26.36%) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[26%] flex items-end justify-between px-2 pr-44 sm:px-6 sm:pr-64">
            {/* LEFT 3D ANIME METROPOLIS CLUSTER (2-point perspective receding toward center-right) */}
            <svg
              viewBox="0 0 340 210"
              preserveAspectRatio="xMinYMax meet"
              className="h-28 w-42 shrink-0 md:h-36 md:w-56 lg:h-48 lg:w-76 xl:h-52 xl:w-84"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="nyLeftAnimeGlow" cx="50%" cy="74%" r="54%">
                  <stop offset="0%" stopColor="#818CF8" stopOpacity="0.58" />
                  <stop offset="48%" stopColor="#F472B6" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#05081A" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="nyLeftFrontBright" x1="0" y1="0" x2="0.2" y2="1">
                  <stop offset="0%" stopColor="#5B78C7" />
                  <stop offset="45%" stopColor="#354B8E" />
                  <stop offset="100%" stopColor="#1B2752" />
                </linearGradient>
                <linearGradient id="nyLeftSideDark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#263468" />
                  <stop offset="100%" stopColor="#0E1533" />
                </linearGradient>
                <linearGradient id="nyLeftHeroFront" x1="0" y1="0" x2="0.15" y2="1">
                  <stop offset="0%" stopColor="#6D8EE0" />
                  <stop offset="42%" stopColor="#3E58A3" />
                  <stop offset="100%" stopColor="#1C2957" />
                </linearGradient>
                <linearGradient id="nyLeftHeroSide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2C3E7A" />
                  <stop offset="100%" stopColor="#101838" />
                </linearGradient>
                <linearGradient id="nyLeftGlassGlint" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.34" />
                  <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="nyLeftBeaconGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#F43F5E" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft anime backlit glow rising behind the 3D skyline */}
              <ellipse cx="168" cy="146" rx="158" ry="68" fill="url(#nyLeftAnimeGlow)" />

              {/* Building 1 (Far-Left 3D Office Block) */}
              <polygon points="4,210 4,104 44,104 44,210" fill="url(#nyLeftFrontBright)" />
              <polygon points="44,210 44,104 64,112 64,210" fill="url(#nyLeftSideDark)" />
              <line x1="4" y1="104" x2="44" y2="104" stroke="#BAE6FD" strokeWidth="1.4" />
              <line x1="44" y1="104" x2="64" y2="112" stroke="#93C5FD" strokeOpacity="0.62" strokeWidth="1.1" />
              <line x1="44" y1="104" x2="44" y2="210" stroke="#93C5FD" strokeOpacity="0.55" strokeWidth="1.1" />
              {[116, 128, 140, 154, 168, 182].map((wy, i) => (
                <g key={wy}>
                  <rect x="10" y={wy} width="12" height="3.2" rx="0.8" fill={i % 2 === 0 ? "#FEF08A" : "#BAE6FD"} opacity="0.88" />
                  <rect x="26" y={wy} width="12" height="3.2" rx="0.8" fill={i % 3 === 0 ? "#F59E0B" : "#FEF9C3"} opacity="0.82" />
                  <polygon
                    points={`48,${wy + 2} 59,${wy + 6} 59,${wy + 9} 48,${wy + 5}`}
                    fill={i % 2 === 0 ? "#7DD3FC" : "#FDE047"}
                    opacity="0.46"
                  />
                </g>
              ))}

              {/* Building 2 (Mid-Left 3D Neon-Crowned Glass Tower) */}
              {/* 3D Mechanical Penthouse */}
              <polygon points="62,64 62,50 96,50 96,64" fill="#4C66B8" />
              <polygon points="96,64 96,50 112,56 112,68" fill="#1E2B59" />
              <line x1="62" y1="50" x2="96" y2="50" stroke="#F472B6" strokeWidth="1.8" />
              {/* Main 3D Tower Shaft */}
              <polygon points="50,210 50,64 102,64 102,210" fill="url(#nyLeftFrontBright)" />
              <polygon points="102,210 102,64 128,74 128,210" fill="url(#nyLeftSideDark)" />
              {/* Diagonal Makoto Shinkai glass reflection band */}
              <polygon points="50,138 102,82 102,114 50,170" fill="url(#nyLeftGlassGlint)" />
              {/* Crisp 3D corner highlight + glowing vertical cyan neon edge */}
              <line x1="50" y1="64" x2="102" y2="64" stroke="#E0F2FE" strokeWidth="1.6" />
              <line x1="102" y1="64" x2="128" y2="74" stroke="#93C5FD" strokeOpacity="0.6" strokeWidth="1.2" />
              <line x1="102" y1="64" x2="102" y2="210" stroke="#7DD3FC" strokeOpacity="0.72" strokeWidth="1.4" />
              {/* Glowing Magenta Anime Vertical Rooftop Sign */}
              <rect x="55" y="70" width="4.5" height="28" rx="1.5" fill="#F472B6" />
              <rect x="56" y="72" width="2.5" height="24" rx="1" fill="#FDF2F8" opacity="0.88" />
              {/* Perspective micro-window grid (front + slanted 3D side wall) */}
              {[76, 88, 100, 112, 124, 136, 148, 160, 172, 184, 196].map((wy, row) => (
                <g key={wy}>
                  {[64, 74, 84, 92].map((wx, col) => {
                    const lit = (row * 3 + col) % 5 !== 0;
                    if (!lit) return null;
                    const c = (row + col) % 3 === 0 ? "#FEF08A" : (row + col) % 3 === 1 ? "#7DD3FC" : "#FBBF24";
                    return (
                      <rect
                        key={wx}
                        x={wx}
                        y={wy}
                        width="6.5"
                        height="3.4"
                        rx="0.7"
                        fill={c}
                        opacity={0.78 + ((row + col) % 2) * 0.18}
                        className={(row + col) % 7 === 0 ? "anime-window-twinkle" : undefined}
                      />
                    );
                  })}
                  {row % 2 === 0 && (
                    <polygon
                      points={`106,${wy + 2} 123,${wy + 9} 123,${wy + 12.2} 106,${wy + 5.2}`}
                      fill={row % 4 === 0 ? "#FEF08A" : "#38BDF8"}
                      opacity="0.45"
                    />
                  )}
                </g>
              ))}

              {/* Building 3 (HERO Iconic Stepped 3D Anime Skyscraper with Glass Crown & Pulsing Spire) */}
              {/* Steel Spire + Animated Red Aviation Beacon */}
              <line x1="170" y1="10" x2="170" y2="26" stroke="#CBD5E1" strokeWidth="1.8" />
              <circle cx="170" cy="10" r="9.5" fill="url(#nyLeftBeaconGlow)" className="anime-beacon-pulse" />
              <circle cx="170" cy="10" r="2.5" fill="#FFE4E6" className="anime-beacon-pulse" />
              {/* Upper Stepped Glass Crown (3D Chamfered Roof) */}
              <polygon points="146,56 146,34 170,20 196,34 196,56" fill="url(#nyLeftHeroFront)" />
              <polygon points="196,56 196,34 220,44 220,66" fill="url(#nyLeftHeroSide)" />
              <polygon points="170,20 196,34 220,44 194,30" fill="#BAE6FD" opacity="0.56" />
              <path d="M146 34 L170 20 L196 34 L220 44" fill="none" stroke="#FEF08A" strokeWidth="1.9" />
              {/* Mid-Shaft (Stepped Setback) */}
              <polygon points="140,132 140,56 202,56 202,132" fill="url(#nyLeftHeroFront)" />
              <polygon points="202,132 202,56 232,68 232,140" fill="url(#nyLeftHeroSide)" />
              {/* Lower Wide Podium */}
              <polygon points="132,210 132,132 206,132 206,210" fill="url(#nyLeftHeroFront)" />
              <polygon points="206,210 206,132 240,144 240,210" fill="url(#nyLeftHeroSide)" />
              {/* Dramatic Anime Diagonal Sky-Reflection Slash on Glass Facade (strictly bounded per tier) */}
              <polygon points="140,116 202,62 202,94 158,132 140,132" fill="url(#nyLeftGlassGlint)" />
              <polygon points="132,190 198,132 206,132 206,146 132,210" fill="url(#nyLeftGlassGlint)" />
              {/* Illuminated Architectural Edge Trims & Sky-Deck Bands */}
              <line x1="140" y1="56" x2="202" y2="56" stroke="#E0F2FE" strokeWidth="1.6" />
              <line x1="140" y1="92" x2="202" y2="92" stroke="#FEF08A" strokeOpacity="0.85" strokeWidth="2.2" />
              <line x1="202" y1="92" x2="232" y2="104" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.8" />
              <line x1="132" y1="132" x2="206" y2="132" stroke="#7DD3FC" strokeWidth="2" />
              <line x1="206" y1="132" x2="240" y2="144" stroke="#38BDF8" strokeOpacity="0.62" strokeWidth="1.6" />
              {/* Razor-Sharp Glowing Front-Right 3D Corner Spine */}
              <line x1="202" y1="56" x2="202" y2="132" stroke="#E0F2FE" strokeOpacity="0.82" strokeWidth="1.6" />
              <line x1="206" y1="132" x2="206" y2="210" stroke="#BAE6FD" strokeOpacity="0.78" strokeWidth="1.6" />
              {/* Vertical Glass Curtain-Wall Mullions */}
              {[154, 170, 186].map((mx) => (
                <line key={mx} x1={mx} y1="36" x2={mx} y2="210" stroke="#BAE6FD" strokeOpacity="0.2" strokeWidth="1" />
              ))}
              {/* Rich Multi-Floor Micro-Windows on Hero 3D Tower */}
              {[42, 64, 74, 83, 100, 110, 120, 142, 154, 166, 178, 190, 200].map((wy, row) => (
                <g key={wy}>
                  {[145, 158, 172, 186].map((wx, col) => {
                    const show = (row * 5 + col * 2) % 4 !== 0;
                    if (!show) return null;
                    const fill =
                      (row + col) % 4 === 0
                        ? "#FEF9C3"
                        : (row + col) % 4 === 1
                          ? "#FBBF24"
                          : (row + col) % 4 === 2
                            ? "#7DD3FC"
                            : "#FDE047";
                    return (
                      <rect
                        key={wx}
                        x={wx}
                        y={wy}
                        width="8.5"
                        height="3.6"
                        rx="0.8"
                        fill={fill}
                        opacity={0.84 + ((row + col) % 2) * 0.14}
                        className={(row + col) % 6 === 0 ? "anime-window-twinkle" : undefined}
                      />
                    );
                  })}
                  {wy > 56 && row % 2 === 1 && (
                    <polygon
                      points={`${wy < 132 ? 207 : 211},${wy + 2} ${wy < 132 ? 227 : 234},${wy + 10} ${wy < 132 ? 227 : 234},${wy + 13.5} ${wy < 132 ? 207 : 211},${wy + 5.5}`}
                      fill={row % 3 === 0 ? "#FEF08A" : "#7DD3FC"}
                      opacity="0.48"
                    />
                  )}
                </g>
              ))}

              {/* Building 4 (Mid-Right Waterfront 3D Condo with Warm Amber Terrace & Neon Strip) */}
              <polygon points="244,210 244,96 294,96 294,210" fill="url(#nyLeftFrontBright)" />
              <polygon points="294,210 294,96 320,106 320,210" fill="url(#nyLeftSideDark)" />
              <polygon points="244,162 294,116 294,136 244,182" fill="url(#nyLeftGlassGlint)" />
              <line x1="244" y1="96" x2="294" y2="96" stroke="#FEF08A" strokeWidth="1.6" />
              <line x1="294" y1="96" x2="294" y2="210" stroke="#7DD3FC" strokeOpacity="0.68" strokeWidth="1.4" />
              <rect x="285" y="102" width="4" height="24" rx="1.2" fill="#38BDF8" />
              {[108, 120, 132, 146, 160, 174, 188].map((wy, i) => (
                <g key={wy}>
                  <rect x="252" y={wy} width="12" height="3.4" rx="0.8" fill={i % 2 === 0 ? "#FEF08A" : "#F59E0B"} opacity="0.88" />
                  <rect x="268" y={wy} width="12" height="3.4" rx="0.8" fill={i % 3 === 0 ? "#BAE6FD" : "#FEF9C3"} opacity="0.86" />
                  <polygon
                    points={`299,${wy + 2} 314,${wy + 8} 314,${wy + 11} 299,${wy + 5}`}
                    fill="#FDE047"
                    opacity="0.42"
                  />
                </g>
              ))}
              {/* Waterfront Promenade Streetlamps */}
              {[34, 124, 236, 316].map((lx) => (
                <circle key={lx} cx={lx} cy="206" r="2.2" fill="#FEF08A" opacity="0.92" />
              ))}
            </svg>

            {/* RIGHT 3D ANIME METROPOLIS CLUSTER (2-point perspective receding toward center-left) */}
            <svg
              viewBox="0 0 340 210"
              preserveAspectRatio="xMaxYMax meet"
              className="hidden h-28 w-40 shrink-0 md:block md:h-36 md:w-52 lg:h-48 lg:w-72 xl:h-52 xl:w-80"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="nyRightAnimeGlow" cx="50%" cy="74%" r="54%">
                  <stop offset="0%" stopColor="#818CF8" stopOpacity="0.58" />
                  <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#05081A" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="nyRightFrontBright" x1="1" y1="0" x2="0.8" y2="1">
                  <stop offset="0%" stopColor="#5B78C7" />
                  <stop offset="45%" stopColor="#354B8E" />
                  <stop offset="100%" stopColor="#1B2752" />
                </linearGradient>
                <linearGradient id="nyRightSideDark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#263468" />
                  <stop offset="100%" stopColor="#0E1533" />
                </linearGradient>
                <linearGradient id="nyRightHeroFront" x1="1" y1="0" x2="0.85" y2="1">
                  <stop offset="0%" stopColor="#6D8EE0" />
                  <stop offset="42%" stopColor="#3E58A3" />
                  <stop offset="100%" stopColor="#1C2957" />
                </linearGradient>
                <linearGradient id="nyRightHeroSide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2C3E7A" />
                  <stop offset="100%" stopColor="#101838" />
                </linearGradient>
                <linearGradient id="nyRightGlassGlint" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.34" />
                  <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="nyRightBeaconGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse cx="172" cy="146" rx="156" ry="68" fill="url(#nyRightAnimeGlow)" />

              {/* Building 1 (Mid-Left Waterfront 3D Condo receding left) */}
              <polygon points="20,210 20,104 46,94 46,210" fill="url(#nyRightSideDark)" />
              <polygon points="46,210 46,94 96,94 96,210" fill="url(#nyRightFrontBright)" />
              <polygon points="46,118 96,162 96,182 46,138" fill="url(#nyRightGlassGlint)" />
              <line x1="46" y1="94" x2="96" y2="94" stroke="#38BDF8" strokeWidth="1.6" />
              <line x1="46" y1="94" x2="46" y2="210" stroke="#93C5FD" strokeOpacity="0.68" strokeWidth="1.4" />
              {[106, 118, 130, 144, 158, 172, 186].map((wy, i) => (
                <g key={wy}>
                  <rect x="54" y={wy} width="14" height="3.4" rx="0.8" fill={i % 2 === 0 ? "#FEF08A" : "#7DD3FC"} opacity="0.88" />
                  <rect x="74" y={wy} width="14" height="3.4" rx="0.8" fill={i % 3 === 0 ? "#F472B6" : "#FEF9C3"} opacity="0.86" />
                  <polygon
                    points={`41,${wy + 2} 25,${wy + 8} 25,${wy + 11} 41,${wy + 5}`}
                    fill="#7DD3FC"
                    opacity="0.42"
                  />
                </g>
              ))}

              {/* Building 2 (HERO Slanted-Crown 3D Anime Landmark Tower) */}
              <line x1="176" y1="10" x2="176" y2="22" stroke="#CBD5E1" strokeWidth="1.8" />
              <circle cx="176" cy="10" r="9.5" fill="url(#nyRightBeaconGlow)" className="anime-beacon-pulse" />
              <circle cx="176" cy="10" r="2.5" fill="#FEF9C3" className="anime-beacon-pulse" />
              <line x1="190" y1="12" x2="190" y2="28" stroke="#94A3B8" strokeWidth="1.3" />
              {/* Diagonal Modernist Crown (Anime Tokyo / Bangkok Landmark) */}
              <polygon points="108,64 108,42 136,30 136,54" fill="url(#nyRightHeroSide)" />
              <polygon points="136,54 136,30 198,18 198,54" fill="url(#nyRightHeroFront)" />
              <path d="M108 42 L136 30 L198 18" fill="none" stroke="#FEF08A" strokeWidth="1.9" />
              {/* Mid Shaft */}
              <polygon points="102,140 102,66 134,54 134,132" fill="url(#nyRightHeroSide)" />
              <polygon points="134,132 134,54 202,54 202,132" fill="url(#nyRightHeroFront)" />
              {/* Lower Wide Podium */}
              <polygon points="96,210 96,144 130,132 130,210" fill="url(#nyRightHeroSide)" />
              <polygon points="130,210 130,132 208,132 208,210" fill="url(#nyRightHeroFront)" />
              {/* Glass Specular Slash */}
              <polygon points="134,66 202,126 202,154 134,94" fill="url(#nyRightGlassGlint)" />
              {/* Luminous Architectural Corner & Deck Trims */}
              <line x1="134" y1="54" x2="202" y2="54" stroke="#E0F2FE" strokeWidth="1.6" />
              <line x1="134" y1="90" x2="202" y2="90" stroke="#F472B6" strokeOpacity="0.88" strokeWidth="2.2" />
              <line x1="102" y1="102" x2="134" y2="90" stroke="#EC4899" strokeOpacity="0.58" strokeWidth="1.8" />
              <line x1="130" y1="132" x2="208" y2="132" stroke="#7DD3FC" strokeWidth="2" />
              <line x1="96" y1="144" x2="130" y2="132" stroke="#38BDF8" strokeOpacity="0.62" strokeWidth="1.6" />
              <line x1="134" y1="54" x2="134" y2="132" stroke="#E0F2FE" strokeOpacity="0.82" strokeWidth="1.6" />
              <line x1="130" y1="132" x2="130" y2="210" stroke="#BAE6FD" strokeOpacity="0.78" strokeWidth="1.6" />
              {[150, 168, 186].map((mx) => (
                <line key={mx} x1={mx} y1="28" x2={mx} y2="210" stroke="#BAE6FD" strokeOpacity="0.2" strokeWidth="1" />
              ))}
              {[38, 62, 72, 81, 98, 108, 118, 142, 154, 166, 178, 190, 200].map((wy, row) => (
                <g key={wy}>
                  {[140, 154, 170, 186].map((wx, col) => {
                    const show = (row * 4 + col * 3) % 5 !== 0;
                    if (!show) return null;
                    const fill =
                      (row + col) % 4 === 0
                        ? "#FEF08A"
                        : (row + col) % 4 === 1
                          ? "#7DD3FC"
                          : (row + col) % 4 === 2
                            ? "#F59E0B"
                            : "#FBCFE8";
                    return (
                      <rect
                        key={wx}
                        x={wx}
                        y={wy}
                        width="9"
                        height="3.6"
                        rx="0.8"
                        fill={fill}
                        opacity={0.84 + ((row + col) % 2) * 0.14}
                        className={(row + col) % 7 === 0 ? "anime-window-twinkle" : undefined}
                      />
                    );
                  })}
                  {wy > 56 && row % 2 === 0 && (
                    <polygon
                      points={`${wy < 132 ? 129 : 125},${wy + 2} ${wy < 132 ? 108 : 102},${wy + 10} ${wy < 132 ? 108 : 102},${wy + 13.5} ${wy < 132 ? 129 : 125},${wy + 5.5}`}
                      fill={row % 4 === 0 ? "#FDE047" : "#F472B6"}
                      opacity="0.46"
                    />
                  )}
                </g>
              ))}

              {/* Building 3 (Far-Right 3D High-Rise with Cyan Neon Strip) */}
              <polygon points="212,210 212,78 238,68 238,210" fill="url(#nyRightSideDark)" />
              <polygon points="238,210 238,68 296,68 296,210" fill="url(#nyRightFrontBright)" />
              <polygon points="238,88 296,138 296,162 238,112" fill="url(#nyRightGlassGlint)" />
              <line x1="238" y1="68" x2="296" y2="68" stroke="#FEF08A" strokeWidth="1.6" />
              <line x1="238" y1="68" x2="238" y2="210" stroke="#7DD3FC" strokeOpacity="0.72" strokeWidth="1.4" />
              <rect x="286" y="74" width="4.5" height="28" rx="1.4" fill="#38BDF8" />
              {[80, 92, 104, 116, 128, 140, 154, 168, 182, 196].map((wy, i) => (
                <g key={wy}>
                  <rect x="246" y={wy} width="12" height="3.4" rx="0.8" fill={i % 2 === 0 ? "#FEF08A" : "#38BDF8"} opacity="0.88" />
                  <rect x="264" y={wy} width="14" height="3.4" rx="0.8" fill={i % 3 === 0 ? "#F59E0B" : "#FEF9C3"} opacity="0.84" />
                  <polygon
                    points={`233,${wy + 2} 217,${wy + 8} 217,${wy + 11} 233,${wy + 5}`}
                    fill="#7DD3FC"
                    opacity="0.44"
                  />
                </g>
              ))}

              {/* Building 4 (Right Edge 3D Block) */}
              <polygon points="288,210 288,120 298,114 298,210" fill="url(#nyRightSideDark)" />
              <polygon points="298,210 298,114 336,114 336,210" fill="url(#nyRightFrontBright)" />
              <line x1="298" y1="114" x2="336" y2="114" stroke="#BAE6FD" strokeWidth="1.3" />
              <line x1="298" y1="114" x2="298" y2="210" stroke="#93C5FD" strokeOpacity="0.55" strokeWidth="1.1" />
              {[126, 140, 154, 168, 184].map((wy, i) => (
                <rect key={wy} x="306" y={wy} width="18" height="3.4" rx="0.8" fill={i % 2 === 0 ? "#FEF08A" : "#BAE6FD"} opacity="0.82" />
              ))}

              {[28, 108, 218, 306].map((lx) => (
                <circle key={lx} cx={lx} cy="206" r="2.2" fill="#FEF08A" opacity="0.92" />
              ))}
            </svg>
          </div>
        </div>
      );

    case "christmas":
      return (
        <div className="relative w-full">
          {/* 3-Layer Snow-Dusted Alpine Mountains & Pine Ridge */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <defs>
              <linearGradient id="xmasFarMt" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.82" />
              </linearGradient>
              <linearGradient id="xmasMidSnow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            {/* Far Alpine Peaks */}
            <path d="M0 130 L180 58 L360 122 L590 46 L810 120 L1050 52 L1260 116 L1440 72 V180 H0 Z" fill="url(#xmasFarMt)" />
            {/* Midground Soft Snow Ridges */}
            <path d="M0 138 Q260 88 540 128 T1080 116 T1440 132 V180 H0 Z" fill="#BFDBFE" opacity="0.62" />
            <path d="M0 150 Q380 108 760 144 T1440 136 V180 H0 Z" fill="url(#xmasMidSnow)" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 pr-44 sm:px-6 sm:pr-64">
            <svg viewBox="0 0 240 135" className="h-22 w-40 shrink-0 md:h-28 md:w-52 lg:h-36 lg:w-64" aria-hidden="true">
              <rect x="48" y="102" width="12" height="26" rx="2" fill="#78350F" />
              <polygon points="54,18 16,70 92,70" fill="#10B981" />
              <polygon points="54,18 36,42 72,42" fill="#FFFFFF" opacity="0.88" />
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
            <svg viewBox="0 0 250 135" className="hidden h-24 w-44 shrink-0 md:block md:h-28 md:w-52 lg:h-36 lg:w-68" aria-hidden="true">
              <defs>
                <radialGradient id="cabinWinGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="42" cy="106" r="19" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.8" />
              <circle cx="42" cy="76" r="13.5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.8" />
              <rect x="30" y="88" width="24" height="5" rx="2.5" fill="#E11D48" />
              <circle cx="37" cy="74" r="1.8" fill="#0F172A" />
              <circle cx="47" cy="74" r="1.8" fill="#0F172A" />
              <polygon points="42,77 52,79 42,81" fill="#F97316" />
              <polygon points="88,78 134,44 180,78" fill="#9A3412" />
              <path d="M84 78 L134 40 L184 78 L174 78 L134 49 L94 78 Z" fill="#FFFFFF" />
              <rect x="98" y="78" width="72" height="48" fill="#78350F" />
              <circle cx="118" cy="100" r="22" fill="url(#cabinWinGlow)" />
              <circle cx="150" cy="100" r="22" fill="url(#cabinWinGlow)" />
              <rect x="110" y="92" width="16" height="16" rx="2" fill="#FEF08A" />
              <rect x="142" y="92" width="16" height="16" rx="2" fill="#FEF08A" />
              <rect x="208" y="102" width="10" height="24" rx="2" fill="#78350F" />
              <polygon points="213,34 180,104 246,104" fill="#059669" />
              <polygon points="213,34 198,64 228,64" fill="#FFFFFF" opacity="0.85" />
            </svg>
          </div>
        </div>
      );

    case "cny":
      return (
        <div className="relative w-full">
          {/* 3-Layer Misty Guilin Ink-Wash Mountains + Auspicious Cloud Waves */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <path d="M0 132 Q190 52 380 124 T780 96 T1180 118 T1440 86 V180 H0 Z" fill="#FCA5A5" opacity="0.32" />
            <path d="M0 140 Q160 104 320 134 T640 130 T960 136 T1280 126 T1440 134 V180 H0 Z" fill="#FED7AA" opacity="0.72" />
            <path d="M0 156 Q200 130 400 154 T800 150 T1200 156 T1440 150 V180 H0 Z" fill="#FDBA74" opacity="0.6" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 pr-44 sm:px-6 sm:pr-64">
            <svg viewBox="0 0 280 135" className="h-20 w-40 shrink-0 md:h-28 md:w-56 lg:h-36 lg:w-72" aria-hidden="true">
              <line x1="88" y1="10" x2="88" y2="26" stroke="#D97706" strokeWidth="3" />
              <circle cx="88" cy="10" r="4" fill="#FACC15" />
              <path d="M40 50 Q88 42 88 22 Q88 42 136 50 L124 56 H52 Z" fill="#DC2626" />
              <rect x="60" y="56" width="56" height="22" fill="#991B1B" />
              <path d="M16 90 Q88 78 88 64 Q88 78 160 90 L144 96 H32 Z" fill="#B91C1C" />
              <rect x="44" y="96" width="88" height="36" fill="#7F1D1D" />
              <rect x="74" y="106" width="28" height="26" rx="12" fill="#FDE047" opacity="0.82" />
              <path d="M166 126 Q206 88 264 78" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="208" cy="94" r="8" fill="#FB7185" />
              <circle cx="238" cy="82" r="9.5" fill="#F43F5E" />
              <circle cx="238" cy="82" r="2.8" fill="#FDE047" />
              <circle cx="260" cy="78" r="6.5" fill="#FDA4AF" />
            </svg>
            <svg viewBox="0 0 220 120" className="hidden h-22 w-40 shrink-0 md:block md:h-26 md:w-44 lg:h-30 lg:w-56" aria-hidden="true">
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
          {/* 3-Layer Watercolor Sakura & Rose Hills */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <path d="M0 126 Q240 72 520 118 T1040 104 T1440 120 V180 H0 Z" fill="#FCE7F3" opacity="0.8" />
            <path d="M0 142 Q280 96 560 136 T1120 128 T1440 138 V180 H0 Z" fill="#FBCFE8" opacity="0.72" />
            <path d="M0 156 Q360 122 720 152 T1440 146 V180 H0 Z" fill="#F9A8D4" opacity="0.54" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 220 125" className="h-22 w-40 shrink-0 md:h-26 md:w-48 lg:h-32 lg:w-56" aria-hidden="true">
              <path d="M46 108 C46 108 10 82 10 58 C10 44 22 34 34 34 C41 34 44.5 40 46 46 C47.5 40 51 34 58 34 C70 34 82 44 82 58 C82 82 46 108 46 108 Z" fill="#EC4899" />
              <rect x="104" y="64" width="84" height="54" rx="8" fill="#FFFFFF" stroke="#F472B6" strokeWidth="2.4" />
              <path d="M104 66 L146 96 L188 66" fill="none" stroke="#F472B6" strokeWidth="2.4" />
              <circle cx="146" cy="94" r="7.5" fill="#E11D48" />
            </svg>
            <svg viewBox="0 0 210 125" className="hidden h-22 w-38 shrink-0 md:block md:h-26 md:w-44 lg:h-32 lg:w-52" aria-hidden="true">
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
          {/* Layered Misty Thai Temple Spires + Shimmering Turquoise Waves */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <path d="M620 132 L644 72 L668 132 Z M686 132 L720 42 L754 132 Z M772 132 L796 76 L820 132 Z" fill="#0284C7" opacity="0.22" />
            <g className="seasonal-wave-drift">
              <path d="M-40 134 Q120 102 280 134 T600 134 T920 134 T1240 134 T1560 134 V192 H-40 Z" fill="#7DD3FC" opacity="0.7" />
              <path d="M-40 152 Q140 128 320 152 T680 152 T1040 152 T1400 152 T1760 152 V192 H-40 Z" fill="#38BDF8" opacity="0.76" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 210 135" className="h-24 w-40 shrink-0 md:h-28 md:w-48 lg:h-34 lg:w-56" aria-hidden="true">
              <defs>
                <linearGradient id="splashArc" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#0284C7" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path d="M62 84 Q34 52 24 38 Q48 46 72 78 Z" fill="url(#splashArc)" />
              <path d="M96 78 Q94 34 112 18 Q116 44 108 78 Z" fill="url(#splashArc)" />
              <path d="M126 84 Q154 50 174 42 Q154 64 134 86 Z" fill="url(#splashArc)" />
              <circle cx="20" cy="30" r="5" fill="#38BDF8" />
              <circle cx="118" cy="14" r="6" fill="#0EA5E9" />
              <circle cx="180" cy="36" r="4.5" fill="#7DD3FC" />
              <circle cx="72" cy="40" r="3.5" fill="#FFFFFF" opacity="0.92" />
              <path d="M52 84 C52 118 144 118 144 84 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.2" />
              <path d="M62 96 Q98 106 134 96" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
              <ellipse cx="98" cy="84" rx="46" ry="9" fill="#BAE6FD" stroke="#64748B" strokeWidth="1.8" />
            </svg>
            <svg viewBox="0 0 170 135" className="hidden h-24 w-32 shrink-0 md:block md:h-28 md:w-40 lg:h-34 lg:w-44" aria-hidden="true">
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
          {/* 3-Layer Haunted Castle Ridge, Misty Hills & Gothic Fence */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <defs>
              <linearGradient id="hwCastleGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#2E1065" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="hwHillGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B1D6A" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#140929" stopOpacity="0.99" />
              </linearGradient>
            </defs>
            {/* Distant Haunted Castle Spire Silhouette with Moonlit Rim */}
            <path
              d="M650 136 V88 L672 56 L694 88 V102 H730 V74 L748 44 L766 74 V136 Z"
              fill="url(#hwCastleGrad)"
              stroke="#C084FC"
              strokeOpacity="0.52"
              strokeWidth="1.4"
            />
            <rect x="742" y="88" width="12" height="16" rx="6" fill="#FDE047" opacity="0.85" />
            <path d="M0 136 Q280 90 580 134 T1120 124 T1440 138 V180 H0 Z" fill="url(#hwHillGrad)" stroke="#A855F7" strokeOpacity="0.38" strokeWidth="1.4" />
            <path d="M0 144 H1440 M0 162 H1440" stroke="#090514" strokeWidth="3" opacity="0.72" />
            {Array.from({ length: 36 }, (_, i) => (
              <line key={i} x1={20 + i * 40} y1="124" x2={20 + i * 40} y2="180" stroke="#090514" strokeWidth="2.5" opacity="0.68" />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 210 130" className="h-24 w-40 shrink-0 md:h-28 md:w-48 lg:h-34 lg:w-56" aria-hidden="true">
              <defs>
                <radialGradient id="hwPumpkinGlow" cx="50%" cy="65%" r="50%">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.54" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="96" cy="96" rx="92" ry="34" fill="url(#hwPumpkinGlow)" />
              <rect x="52" y="42" width="10" height="16" rx="2" fill="#15803D" />
              <ellipse cx="57" cy="84" rx="38" ry="28" fill="#EA580C" />
              <ellipse cx="57" cy="84" rx="22" ry="28" fill="#F97316" />
              <polygon points="41,76 50,68 53,79" fill="#FEF08A" />
              <polygon points="73,76 64,68 61,79" fill="#FEF08A" />
              <path d="M41 92 Q57 104 73 92" fill="none" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
              <rect x="132" y="64" width="7" height="12" rx="2" fill="#15803D" />
              <ellipse cx="135" cy="94" rx="25" ry="19" fill="#EA580C" />
              <ellipse cx="135" cy="94" rx="14" ry="19" fill="#FB923C" />
              <polygon points="124,89 130,84 132,91" fill="#FEF08A" />
              <polygon points="146,89 140,84 138,91" fill="#FEF08A" />
              <path d="M126 99 Q135 106 144 99" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <svg viewBox="0 0 190 130" className="hidden h-24 w-36 shrink-0 md:block md:h-28 md:w-40 lg:h-34 lg:w-48" aria-hidden="true">
              <path d="M128 124 V44 Q110 24 88 18 M128 68 Q154 46 174 40" stroke="#C084FC" strokeOpacity="0.48" strokeWidth="8.2" fill="none" strokeLinecap="round" />
              <path d="M128 124 V44 Q110 24 88 18 M128 68 Q154 46 174 40" stroke="#241242" strokeWidth="6" fill="none" strokeLinecap="round" />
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
          {/* Moonlit Riverside Thai Temple Prang Silhouette + Golden River Reflection */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-26 w-full sm:h-40" aria-hidden="true">
            <defs>
              <linearGradient id="lkHorizonGlow" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
                <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#060E24" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="lkPrangGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#435699" />
                <stop offset="100%" stopColor="#1B2A59" />
              </linearGradient>
              <linearGradient id="lkRiverBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#04091B" stopOpacity="0.99" />
              </linearGradient>
            </defs>
            <rect x="0" y="34" width="1440" height="94" fill="url(#lkHorizonGlow)" />
            {/* Wat Arun-inspired riverside prang silhouettes with moonlit golden rim */}
            <path
              d="M96 130 L124 54 L152 130 Z M156 130 L176 82 L196 130 Z M654 130 L682 68 L710 130 Z M714 130 L734 92 L754 130 Z M1154 130 L1182 48 L1210 130 Z"
              fill="url(#lkPrangGrad)"
              stroke="#FDE68A"
              strokeOpacity="0.58"
              strokeWidth="1.5"
            />
            <rect x="0" y="126" width="1440" height="54" fill="url(#lkRiverBg)" />
            <line x1="0" y1="126.5" x2="1440" y2="126.5" stroke="#FDE68A" strokeOpacity="0.42" strokeWidth="1.2" />
            <path
              d="M980 142 H1180 M1010 154 H1150 M1040 166 H1120 M560 150 H710"
              stroke="#FDE68A"
              strokeOpacity="0.52"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-1 flex items-end justify-between px-4 pr-44 sm:bottom-2 sm:px-10 sm:pr-64">
            <svg viewBox="0 0 140 100" className="h-20 w-28 shrink-0 md:h-24 md:w-34 lg:h-26 lg:w-38" aria-hidden="true">
              <defs>
                <radialGradient id="krathongCandleGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="70" cy="86" rx="44" ry="5" fill="#FDE68A" opacity="0.26" />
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
            <svg viewBox="0 0 140 100" className="hidden h-18 w-26 shrink-0 md:block md:h-22 md:w-32 lg:h-24 lg:w-34" aria-hidden="true">
              <defs>
                <radialGradient id="krathongCandleGlowR" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="70" cy="86" rx="40" ry="4.5" fill="#FDE68A" opacity="0.26" />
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
          {/* 3-Layer Watercolor Botanical Rolling Hills */}
          <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="block h-24 w-full sm:h-38" aria-hidden="true">
            <path d="M0 120 Q280 68 620 116 T1280 96 L1440 114 V180 H0 Z" fill="#E0F2FE" opacity="0.72" />
            <path d="M0 136 Q320 92 680 134 T1440 124 V180 H0 Z" fill="#BAE6FD" opacity="0.55" />
            <path d="M0 152 Q380 116 760 148 T1440 142 V180 H0 Z" fill="#A7F3D0" opacity="0.55" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pr-44 sm:px-8 sm:pr-64">
            <svg viewBox="0 0 180 110" className="h-20 w-32 shrink-0 md:h-24 md:w-40 lg:h-28 lg:w-44" aria-hidden="true">
              <path d="M36 104 Q32 54 64 20" stroke="#0D9488" strokeWidth="3.2" fill="none" />
              <ellipse cx="24" cy="70" rx="16" ry="7.5" fill="#34D399" transform="rotate(-32 24 70)" />
              <ellipse cx="52" cy="58" rx="16" ry="7.5" fill="#10B981" transform="rotate(28 52 58)" />
              <ellipse cx="44" cy="34" rx="13" ry="6.5" fill="#F59E0B" transform="rotate(-18 44 34)" />
              <path d="M104 104 Q112 68 134 46" stroke="#65A30D" strokeWidth="2.8" fill="none" />
              <ellipse cx="118" cy="76" rx="14" ry="6.5" fill="#84CC16" transform="rotate(-24 118 76)" />
              <ellipse cx="136" cy="56" rx="12" ry="6" fill="#D97706" transform="rotate(20 136 56)" />
            </svg>
            <svg viewBox="0 0 160 110" className="hidden h-20 w-28 shrink-0 md:block md:h-24 md:w-36 lg:h-28 lg:w-40" aria-hidden="true">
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
      {/* Multi-Tone Atmospheric Glow, Living Aurora Ribbon & Horizon Illumination */}
      <div
        className="absolute -top-24 -left-24 h-[480px] w-[480px] rounded-full blur-3xl"
        style={{ background: glows.topLeft }}
      />
      <div
        className="absolute top-1/5 -right-24 h-[460px] w-[460px] rounded-full blur-3xl"
        style={{ background: glows.topRight }}
      />
      <div
        className="seasonal-aurora-drift absolute -inset-x-16 top-[16%] h-52 rounded-full blur-3xl"
        style={{ background: glows.auroraRibbon }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-56 blur-2xl"
        style={{ background: glows.bottomHorizon }}
      />

      {/* Grandmaster v3 60fps Canvas Effects Engine */}
      <SeasonalCanvasEngine themeId={themeId} />

      {/* Top Corner & Upper-Sky Seasonal Framing Motifs (flush below 64px/68px header) */}
      <TopSeasonalFraming themeId={themeId} />

      {/* 3-Plane Seamless Responsive Scenic Horizon */}
      <div className="absolute inset-x-0 bottom-0">
        <BottomSeasonalHorizon themeId={themeId} />
      </div>
    </div>
  );
}
