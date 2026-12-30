"use client";

import { useEffect, useRef } from "react";
import { audioAsmr } from "@/lib/audioAsmr";
import { buildFestivalBeadSprites } from "@/lib/beadSprites";
import type { BeadDensityLevel } from "@/lib/siteConfig";
import { hexToRgbTuple, type FestivalThemeConfig } from "@/lib/themeManager";

interface FallingBeadsCanvasProps {
  theme: FestivalThemeConfig;
  density?: BeadDensityLevel;
  gravityScale?: number;
  showSprites?: boolean;
}

interface BeadParticle {
  kind: "bead" | "sprite";
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVy: number;
  radius: number;
  depth: 0 | 1 | 2;
  rot: number;
  rotVel: number;
  tilt: number;
  tiltVel: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  colorIndex: number;
  spriteIndex: number;
  r: number;
  g: number;
  b: number;
  tr: number;
  tg: number;
  tb: number;
}

interface ShockwaveRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const MAX_CANVAS_DIM = 4096;
const BEAD_HOLE_RATIO = 0.44;
const BEAD_HEIGHT_RATIO = 1.68;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function releaseSpriteCanvases(list: HTMLCanvasElement[]): void {
  for (const sp of list) {
    sp.width = 0;
    sp.height = 0;
  }
}

/**
 * Interactive 60fps HiDPI Falling 3D Photorealistic Perler Beads + Festival Bead Gimmick Sprites
 * - Solid 100% opaque LDPE plastic cylinders (zero X-ray translucency or double-washer artifacts)
 * - Mixed with tumbling pre-baked 7x7 Perler-bead pixel gimmick sprites for all 40 festivals
 * - Pre-cached unit-space cylindrical studio lighting gradients (0 per-frame allocations)
 * - Window-level Mouse/Touch Brush (100px) + Click Shockwave (180px) + ASMR audio feedback
 */
export default function FallingBeadsCanvas({
  theme,
  density = "medium",
  gravityScale = 1,
  showSprites = true,
}: FallingBeadsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<FestivalThemeConfig>(theme);
  const densityRef = useRef<BeadDensityLevel>(density);
  const gravityRef = useRef<number>(gravityScale);
  const showSpritesRef = useRef<boolean>(showSprites);
  const beadsRef = useRef<BeadParticle[]>([]);
  const spritesRef = useRef<HTMLCanvasElement[]>([]);
  const onThemeRedrawRef = useRef<(() => void) | null>(null);
  const onDensityReseedRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    densityRef.current = density;
    onDensityReseedRef.current?.();
  }, [density]);

  useEffect(() => {
    gravityRef.current = clamp(gravityScale, 0.4, 2.2);
    showSpritesRef.current = showSprites;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onThemeRedrawRef.current?.();
    }
  }, [gravityScale, showSprites]);

  // Smoothly update bead colors & rebuild pre-baked festival pixel sprites on theme change
  useEffect(() => {
    themeRef.current = theme;
    const palette = theme.beads.map(hexToRgbTuple);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Release previous offscreen sprites and bake new festival sprites cleanly
    const prevSprites = spritesRef.current;
    const nextSprites = buildFestivalBeadSprites(
      theme.spriteKeys,
      theme.accent,
      theme.secondaryAccent,
      theme.beads
    );
    spritesRef.current = nextSprites;
    releaseSpriteCanvases(prevSprites);

    for (const bead of beadsRef.current) {
      const [tr, tg, tb] = palette[bead.colorIndex % palette.length];
      bead.tr = tr;
      bead.tg = tg;
      bead.tb = tb;
      if (prefersReduced) {
        bead.r = tr;
        bead.g = tg;
        bead.b = tb;
      }
    }

    if (prefersReduced) {
      onThemeRedrawRef.current?.();
    }
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let isHidden = document.hidden;

    let width = Math.min(window.innerWidth, MAX_CANVAS_DIM);
    let height = Math.min(window.innerHeight, MAX_CANVAS_DIM);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      width = Math.min(window.innerWidth, MAX_CANVAS_DIM);
      height = Math.min(window.innerHeight, MAX_CANVAS_DIM);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const effectiveDpr = Math.min(
        dpr,
        MAX_CANVAS_DIM / Math.max(1, width),
        MAX_CANVAS_DIM / Math.max(1, height)
      );
      canvas.width = Math.floor(width * effectiveDpr);
      canvas.height = Math.floor(height * effectiveDpr);
      ctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
    };
    syncSize();

    // Pre-cached unit-space 3D studio lighting gradients (0 per-frame allocations in drawFrame!)
    const barrelLightGrad = ctx.createLinearGradient(-1, 0, 1, 0);
    barrelLightGrad.addColorStop(0.0, "rgba(0,0,0,0.34)");
    barrelLightGrad.addColorStop(0.16, "rgba(0,0,0,0.08)");
    barrelLightGrad.addColorStop(0.32, "rgba(255,255,255,0.44)");
    barrelLightGrad.addColorStop(0.46, "rgba(255,255,255,0.12)");
    barrelLightGrad.addColorStop(0.68, "rgba(0,0,0,0.14)");
    barrelLightGrad.addColorStop(0.86, "rgba(0,0,0,0.42)");
    barrelLightGrad.addColorStop(0.96, "rgba(0,0,0,0.22)");
    barrelLightGrad.addColorStop(1.0, "rgba(255,255,255,0.16)");

    const innerBoreGrad = ctx.createLinearGradient(-BEAD_HOLE_RATIO, 0, BEAD_HOLE_RATIO, 0);
    innerBoreGrad.addColorStop(0.0, "rgba(0,0,0,0.62)");
    innerBoreGrad.addColorStop(0.45, "rgba(0,0,0,0.42)");
    innerBoreGrad.addColorStop(0.82, "rgba(255,255,255,0.16)");
    innerBoreGrad.addColorStop(1.0, "rgba(0,0,0,0.28)");

    const topCapGrad = ctx.createLinearGradient(-1, -1, 1, 1);
    topCapGrad.addColorStop(0.0, "rgba(255,255,255,0.34)");
    topCapGrad.addColorStop(0.45, "rgba(255,255,255,0.08)");
    topCapGrad.addColorStop(1.0, "rgba(0,0,0,0.18)");

    const ripples: ShockwaveRipple[] = [];

    const createParticle = (
      randomY: boolean,
      idx: number,
      kind: "bead" | "sprite"
    ): BeadParticle => {
      const depth = (idx % 3) as 0 | 1 | 2;
      const palette = themeRef.current.beads.map(hexToRgbTuple);
      const colorIndex = idx;
      const [r, g, b] = palette[colorIndex % palette.length];

      const radius =
        kind === "sprite"
          ? depth === 0
            ? 14
            : depth === 1
              ? 18
              : 22
          : depth === 0
            ? 4.4 + Math.random() * 1.4
            : depth === 1
              ? 6.4 + Math.random() * 1.8
              : 8.6 + Math.random() * 2.2;

      const baseVy =
        kind === "sprite"
          ? 0.36 + depth * 0.16 + Math.random() * 0.18
          : depth === 0
            ? 0.28 + Math.random() * 0.2
            : depth === 1
              ? 0.46 + Math.random() * 0.3
              : 0.68 + Math.random() * 0.4;

      return {
        kind,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 3 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 0.16,
        vy: baseVy,
        baseVy,
        radius,
        depth,
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * (kind === "sprite" ? 0.01 : 0.014),
        tilt: 0.35 + Math.random() * (Math.PI - 0.7),
        tiltVel: (Math.random() - 0.5) * 0.016,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.011,
        swayAmp: kind === "sprite" ? 0.22 + depth * 0.08 : 0.14 + depth * 0.07,
        colorIndex,
        spriteIndex: idx,
        r,
        g,
        b,
        tr: r,
        tg: g,
        tb: b,
      };
    };

    const targetCounts = () => {
      const mobile = width < 768;
      const level = densityRef.current;
      if (level === "low") {
        return mobile ? { beads: 10, sprites: 3 } : { beads: 22, sprites: 5 };
      }
      if (level === "high") {
        return mobile ? { beads: 24, sprites: 7 } : { beads: 58, sprites: 14 };
      }
      return mobile ? { beads: 18, sprites: 5 } : { beads: 42, sprites: 10 };
    };

    const seedParticles = () => {
      const { beads, sprites } = targetCounts();
      const next: BeadParticle[] = [];
      for (let i = 0; i < beads; i++) {
        next.push(createParticle(true, i, "bead"));
      }
      for (let i = 0; i < sprites; i++) {
        next.push(createParticle(true, i, "sprite"));
      }
      next.sort((a, b) => a.depth - b.depth);
      beadsRef.current = next;
    };
    seedParticles();
    onDensityReseedRef.current = () => {
      seedParticles();
      if (reducedMotion) drawFrame(0);
    };

    // Pointer brush velocity tracking
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let lastPointerTs = 0;

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (reducedMotion || target?.closest('[role="dialog"]')) return;

      const now = performance.now();
      const px = e.clientX;
      const py = e.clientY;

      if (lastPointerTs === 0 || now - lastPointerTs > 140) {
        lastPointerX = px;
        lastPointerY = py;
        lastPointerTs = now;
        return;
      }

      const dtMs = Math.max(8, now - lastPointerTs);
      const pvx = clamp(((px - lastPointerX) / dtMs) * 16, -40, 40);
      const pvy = clamp(((py - lastPointerY) / dtMs) * 16, -40, 40);
      const speed = Math.hypot(pvx, pvy);

      lastPointerX = px;
      lastPointerY = py;
      lastPointerTs = now;

      if (speed < 0.8) return;

      const brushRadius = 100;
      let hitCount = 0;

      for (const bead of beadsRef.current) {
        const dx = bead.x - px;
        const dy = bead.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < brushRadius) {
          const falloff = 1 - dist / brushRadius;
          const depthFactor = bead.depth === 0 ? 0.55 : bead.depth === 1 ? 0.85 : 1.15;
          const nx = dist > 0.01 ? dx / dist : Math.cos(bead.rot);
          const ny = dist > 0.01 ? dy / dist : Math.sin(bead.rot);

          bead.vx = clamp(
            bead.vx + (pvx * 0.24 + nx * Math.min(speed, 14) * 0.16) * falloff * depthFactor,
            -24,
            24
          );
          bead.vy = clamp(
            bead.vy + (pvy * 0.22 + ny * Math.min(speed, 14) * 0.14) * falloff * depthFactor,
            -24,
            24
          );
          bead.rotVel = clamp(
            bead.rotVel + (pvx >= 0 ? 1 : -1) * Math.min(speed * 0.014, 0.22) * falloff,
            -0.45,
            0.45
          );
          bead.tiltVel = clamp(
            bead.tiltVel + Math.min(speed * 0.012, 0.18) * falloff,
            -0.45,
            0.45
          );
          hitCount++;
        }
      }

      if (hitCount > 0) {
        audioAsmr.playBeadsRustle(Math.min(1, 0.35 + speed * 0.04));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest(
          'button, a, input, select, textarea, [role="button"], [role="dialog"], [data-no-shockwave="true"]'
        )
      ) {
        return;
      }

      const cx = e.clientX;
      const cy = e.clientY;
      const shockRadius = 180;

      if (ripples.length >= 6) ripples.shift();
      ripples.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: shockRadius,
        alpha: 0.85,
      });

      let affected = 0;
      for (const bead of beadsRef.current) {
        const dx = bead.x - cx;
        const dy = bead.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < shockRadius) {
          const falloff = 1 - dist / shockRadius;
          const nx = dist > 0.01 ? dx / dist : Math.cos(bead.rot);
          const ny = dist > 0.01 ? dy / dist : Math.sin(bead.rot);
          const impulse = (5.8 + bead.depth * 1.9) * (0.35 + falloff * 0.85);

          bead.vx = clamp(bead.vx + nx * impulse, -24, 24);
          bead.vy = clamp(bead.vy + ny * impulse - 1.2 * falloff, -24, 24);
          bead.rotVel = clamp(
            bead.rotVel + (nx >= 0 ? 1 : -1) * (0.14 + Math.random() * 0.14) * falloff,
            -0.45,
            0.45
          );
          bead.tiltVel = clamp(bead.tiltVel + (0.12 + Math.random() * 0.12) * falloff, -0.45, 0.45);
          affected++;
        }
      }

      if (affected > 0) {
        audioAsmr.playPlasticClick(0.65);
      }
    };

    const drawBead = (
      bead: BeadParticle,
      isDarkTheme: boolean,
      pageBgRgb: [number, number, number]
    ) => {
      const r = bead.radius;
      const cosT = Math.abs(Math.cos(bead.tilt));
      const sinT = Math.abs(Math.sin(bead.tilt));

      const ry = Math.max(0.03, cosT);
      const h = BEAD_HEIGHT_RATIO * sinT;
      const topY = -h * 0.5;
      const botY = h * 0.5;
      const ryIn = BEAD_HOLE_RATIO * ry;

      const depthFade = bead.depth === 0 ? 0.34 : bead.depth === 1 ? 0.14 : 0;
      const [mr, mg, mb] = mixRgb([bead.r, bead.g, bead.b], pageBgRgb, depthFade);
      const baseFill = `rgb(${clampByte(mr)}, ${clampByte(mg)}, ${clampByte(mb)})`;

      ctx.save();
      ctx.translate(bead.x, bead.y);
      ctx.rotate(bead.rot);
      ctx.scale(r, r);
      ctx.globalAlpha = 1;

      // 1. Solid 100% Opaque 3D Cylinder Outer Barrel Wall
      if (h > 0.04) {
        ctx.beginPath();
        ctx.moveTo(-1, topY);
        ctx.lineTo(-1, botY);
        ctx.ellipse(0, botY, 1, ry, 0, Math.PI, 0, true);
        ctx.lineTo(1, topY);
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI, false);
        ctx.closePath();

        ctx.fillStyle = baseFill;
        ctx.fill();
        ctx.fillStyle = barrelLightGrad;
        ctx.fill();

        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.16)" : "rgba(17,17,17,0.16)";
        ctx.lineWidth = 0.055;
        ctx.stroke();
      }

      // 2. True Deep Hollow Inner Bore Tube
      if (ry > 0.06 && h > 0.04) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.beginPath();
        ctx.rect(-1.2, topY - 1.2, 2.4, h + 2.4);
        ctx.ellipse(0, botY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2, true);

        ctx.fillStyle = baseFill;
        ctx.fill("evenodd");
        ctx.fillStyle = innerBoreGrad;
        ctx.fill("evenodd");
        ctx.restore();
      }

      // 3. Solid 100% Opaque Beveled Top Face
      if (ry > 0.05) {
        ctx.beginPath();
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2, true);

        ctx.fillStyle = baseFill;
        ctx.fill("evenodd");
        ctx.fillStyle = topCapGrad;
        ctx.fill("evenodd");

        ctx.beginPath();
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.22)" : "rgba(17,17,17,0.18)";
        ctx.lineWidth = 0.055;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, topY, 0.89, ry * 0.89, 0, Math.PI * 1.05, Math.PI * 1.72);
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.44)" : "rgba(255,255,255,0.72)";
        ctx.lineWidth = 0.095;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isDarkTheme ? "rgba(0,0,0,0.48)" : "rgba(17,17,17,0.26)";
        ctx.lineWidth = 0.055;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO * 1.06, ryIn * 1.06, 0, Math.PI * 0.14, Math.PI * 0.82);
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.62)";
        ctx.lineWidth = 0.06;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawFestivalSprite = (bead: BeadParticle, spriteCanvas: HTMLCanvasElement) => {
      const drawSize = bead.radius * 2;
      ctx.save();
      ctx.translate(bead.x, bead.y);
      ctx.rotate(bead.rot * 0.45);
      ctx.globalAlpha = bead.depth === 0 ? 0.58 : bead.depth === 1 ? 0.8 : 0.95;
      ctx.drawImage(spriteCanvas, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const activeCfg = themeRef.current;
      const pageBgRgb = hexToRgbTuple(activeCfg.bg);
      const [ar, ag, ab] = hexToRgbTuple(activeCfg.accent);
      const rippleStroke = `rgba(${ar}, ${ag}, ${ab}, 0.45)`;

      // 1. Minimalist click shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.12 * dt + 2.4 * dt;
        rp.alpha -= 0.024 * dt;
        if (rp.alpha <= 0.02 || rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rippleStroke;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Update physics & smooth theme color transitions + draw 3D beads & festival bead sprites
      const colorLerp = Math.min(1, 0.085 * dt);
      const activeSprites = spritesRef.current;
      const gScale = gravityRef.current;
      const spritesVisible = showSpritesRef.current;

      for (const bead of beadsRef.current) {
        bead.r += (bead.tr - bead.r) * colorLerp;
        bead.g += (bead.tg - bead.g) * colorLerp;
        bead.b += (bead.tb - bead.b) * colorLerp;

        const targetVy = bead.baseVy * gScale;

        if (dt > 0) {
          bead.swayPhase += bead.swaySpeed * dt;
          const swayVx = Math.sin(bead.swayPhase) * bead.swayAmp;

          bead.vx *= Math.pow(0.962, dt);
          bead.vy += (targetVy - bead.vy) * Math.min(1, 0.032 * dt);

          bead.x += (bead.vx + swayVx) * dt;
          bead.y += bead.vy * dt;

          bead.rot += bead.rotVel * dt;
          bead.tilt += bead.tiltVel * dt;
          bead.rotVel *= Math.pow(0.982, dt);
          bead.tiltVel *= Math.pow(0.982, dt);

          if (Math.abs(bead.rotVel) < 0.008) {
            bead.rotVel += (bead.rotVel >= 0 ? 1 : -1) * 0.0005 * dt;
          }
          if (Math.abs(bead.tiltVel) < 0.009) {
            bead.tiltVel += (bead.tiltVel >= 0 ? 1 : -1) * 0.0005 * dt;
          }

          const pad = bead.radius * 3;
          if (bead.y > height + pad) {
            bead.y = -pad;
            bead.x = Math.random() * width;
            bead.vx = (Math.random() - 0.5) * 0.16;
            bead.vy = targetVy;
          } else if (bead.y < -pad * 2.5) {
            bead.y = -pad;
            bead.vy = Math.abs(bead.vy) * 0.35 + targetVy;
          }
          if (bead.x < -pad) bead.x = width + pad;
          else if (bead.x > width + pad) bead.x = -pad;
        }

        if (bead.kind === "sprite") {
          if (spritesVisible && activeSprites.length > 0) {
            drawFestivalSprite(bead, activeSprites[bead.spriteIndex % activeSprites.length]);
          }
        } else if (bead.kind === "bead") {
          drawBead(bead, activeCfg.isDark, pageBgRgb);
        }
      }
    };

    onThemeRedrawRef.current = () => drawFrame(0);

    let rafId = 0;
    let prevTs = performance.now();

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (isHidden || reducedMotion) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - prevTs) / 16.6667, 2.2);
      prevTs = now;
      drawFrame(dt);
    };

    const startLoop = () => {
      if (rafId || isHidden || reducedMotion) return;
      prevTs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      startLoop();
    }

    const onResize = () => {
      const prevW = width;
      const prevH = height;
      syncSize();
      if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (const bead of beadsRef.current) {
          bead.x *= sx;
          bead.y *= sy;
        }
        for (const rp of ripples) {
          rp.x *= sx;
          rp.y *= sy;
        }
      }
      const { beads, sprites } = targetCounts();
      if (Math.abs(beadsRef.current.length - (beads + sprites)) > 6) {
        seedParticles();
      }
      if (reducedMotion) drawFrame(0);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) stopLoop();
      else if (!reducedMotion) startLoop();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        drawFrame(0);
      } else {
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      onThemeRedrawRef.current = null;
      onDensityReseedRef.current = null;
      stopLoop();
      releaseSpriteCanvases(spritesRef.current);
      spritesRef.current = [];
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
      }}
      className="h-full w-full"
    />
  );
}
