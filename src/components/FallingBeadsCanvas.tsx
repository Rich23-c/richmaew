"use client";

import { useEffect, useRef } from "react";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  getEditorialTheme,
  hexToRgbTuple,
  type EditorialThemeId,
} from "@/lib/themeManager";

interface FallingBeadsCanvasProps {
  themeId: EditorialThemeId;
}

interface BeadParticle {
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
const BEAD_HEIGHT_RATIO = 1.68; // Authentic 5mm Perler bead cylinder height-to-radius ratio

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

/**
 * Interactive 60fps HiDPI Falling 3D Photorealistic Perler Beads Canvas
 * - Solid 100% opaque LDPE plastic cylinders (zero X-ray translucency or double-washer artifacts)
 * - True trigonometric 3D cylinder projection (ry = r * |cos(tilt)|, h = 1.68r * |sin(tilt)|)
 * - Pre-cached unit-space cylindrical studio lighting gradients (zero per-frame gradient allocations)
 * - Realistic hollow inner bore with reversed interior lighting + beveled rim catchlights
 * - Aerial-perspective depth blending for far beads + window-level Brush (100px) & Click Shockwave (180px)
 */
export default function FallingBeadsCanvas({ themeId }: FallingBeadsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeIdRef = useRef<EditorialThemeId>(themeId);
  const beadsRef = useRef<BeadParticle[]>([]);
  const onThemeRedrawRef = useRef<(() => void) | null>(null);

  // Update target colors smoothly whenever theme changes (zero canvas teardown)
  useEffect(() => {
    themeIdRef.current = themeId;
    const palette = getEditorialTheme(themeId).beadColors.map(hexToRgbTuple);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  }, [themeId]);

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
    // 1. Cylindrical outer LDPE plastic wall shading (key specular streak + curved core shadow + rim bounce)
    const barrelLightGrad = ctx.createLinearGradient(-1, 0, 1, 0);
    barrelLightGrad.addColorStop(0.0, "rgba(0,0,0,0.34)");
    barrelLightGrad.addColorStop(0.16, "rgba(0,0,0,0.08)");
    barrelLightGrad.addColorStop(0.32, "rgba(255,255,255,0.44)");
    barrelLightGrad.addColorStop(0.46, "rgba(255,255,255,0.12)");
    barrelLightGrad.addColorStop(0.68, "rgba(0,0,0,0.14)");
    barrelLightGrad.addColorStop(0.86, "rgba(0,0,0,0.42)");
    barrelLightGrad.addColorStop(0.96, "rgba(0,0,0,0.22)");
    barrelLightGrad.addColorStop(1.0, "rgba(255,255,255,0.16)");

    // 2. Reversed interior cylindrical tube shading (deep shadow left wall, soft key bounce right inner wall)
    const innerBoreGrad = ctx.createLinearGradient(-BEAD_HOLE_RATIO, 0, BEAD_HOLE_RATIO, 0);
    innerBoreGrad.addColorStop(0.0, "rgba(0,0,0,0.62)");
    innerBoreGrad.addColorStop(0.45, "rgba(0,0,0,0.42)");
    innerBoreGrad.addColorStop(0.82, "rgba(255,255,255,0.16)");
    innerBoreGrad.addColorStop(1.0, "rgba(0,0,0,0.28)");

    // 3. Directional top bevel face shading (soft overhead studio softbox)
    const topCapGrad = ctx.createLinearGradient(-1, -1, 1, 1);
    topCapGrad.addColorStop(0.0, "rgba(255,255,255,0.34)");
    topCapGrad.addColorStop(0.45, "rgba(255,255,255,0.08)");
    topCapGrad.addColorStop(1.0, "rgba(0,0,0,0.18)");

    const ripples: ShockwaveRipple[] = [];

    const createBead = (randomY: boolean, idx: number): BeadParticle => {
      const depth = (idx % 3) as 0 | 1 | 2;
      const palette = getEditorialTheme(themeIdRef.current).beadColors.map(hexToRgbTuple);
      const colorIndex = idx;
      const [r, g, b] = palette[colorIndex % palette.length];

      // Realistic miniature Perler bead parallax sizing
      const radius =
        depth === 0
          ? 4.4 + Math.random() * 1.4
          : depth === 1
            ? 6.4 + Math.random() * 1.8
            : 8.6 + Math.random() * 2.2;

      const baseVy =
        depth === 0
          ? 0.28 + Math.random() * 0.2
          : depth === 1
            ? 0.46 + Math.random() * 0.3
            : 0.68 + Math.random() * 0.4;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 3 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 0.16,
        vy: baseVy,
        baseVy,
        radius,
        depth,
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 0.014,
        tilt: 0.35 + Math.random() * (Math.PI - 0.7),
        tiltVel: (Math.random() - 0.5) * 0.016,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.011,
        swayAmp: 0.14 + depth * 0.07,
        colorIndex,
        r,
        g,
        b,
        tr: r,
        tg: g,
        tb: b,
      };
    };

    const targetBeadCount = () => (width < 768 ? 22 : 52);

    const seedBeads = () => {
      const count = targetBeadCount();
      const next: BeadParticle[] = [];
      for (let i = 0; i < count; i++) {
        next.push(createBead(true, i));
      }
      next.sort((a, b) => a.depth - b.depth);
      beadsRef.current = next;
    };
    seedBeads();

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
        alpha: 0.9,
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

      // Authentic 3D orthographic cylinder projection:
      // ry = projected ellipse minor axis, h = projected cylinder barrel height
      const ry = Math.max(0.03, cosT);
      const h = BEAD_HEIGHT_RATIO * sinT;
      const topY = -h * 0.5;
      const botY = h * 0.5;
      const ryIn = BEAD_HOLE_RATIO * ry;

      // Aerial-perspective depth blending (keeps every bead 100% solid opaque — ZERO X-ray ghosting!)
      const depthFade = bead.depth === 0 ? 0.34 : bead.depth === 1 ? 0.14 : 0;
      const [mr, mg, mb] = mixRgb([bead.r, bead.g, bead.b], pageBgRgb, depthFade);
      const baseFill = `rgb(${clampByte(mr)}, ${clampByte(mg)}, ${clampByte(mb)})`;

      ctx.save();
      ctx.translate(bead.x, bead.y);
      ctx.rotate(bead.rot);
      ctx.scale(r, r);
      ctx.globalAlpha = 1;

      // 1. Solid 100% Opaque 3D Cylinder Outer Barrel Wall (with glossy LDPE studio lighting)
      if (h > 0.04) {
        ctx.beginPath();
        ctx.moveTo(-1, topY);
        ctx.lineTo(-1, botY);
        // Bottom cap outer arc (PI -> PI/2 -> 0 = lower belly in Canvas +Y down)
        ctx.ellipse(0, botY, 1, ry, 0, Math.PI, 0, true);
        ctx.lineTo(1, topY);
        // Top cap front lip arc (0 -> PI/2 -> PI = front lower lip of top cap)
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI, false);
        ctx.closePath();

        ctx.fillStyle = baseFill;
        ctx.fill();
        ctx.fillStyle = barrelLightGrad;
        ctx.fill();

        // Subtle crisp outer barrel rim contour
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.16)" : "rgba(17,17,17,0.16)";
        ctx.lineWidth = 0.055;
        ctx.stroke();
      }

      // 2. True Deep Hollow Inner Bore Tube (clipped to top aperture; open pass-through stays transparent)
      if (ry > 0.06 && h > 0.04) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2);
        ctx.clip();

        // Interior wall = top aperture minus bottom exit hole (shows real curved inner plastic tube)
        ctx.beginPath();
        ctx.rect(-1.2, topY - 1.2, 2.4, h + 2.4);
        ctx.ellipse(0, botY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2, true);

        ctx.fillStyle = baseFill;
        ctx.fill("evenodd");
        ctx.fillStyle = innerBoreGrad;
        ctx.fill("evenodd");
        ctx.restore();
      }

      // 3. Solid 100% Opaque Beveled Top Face (evenodd hollow ring + directional softbox shading)
      if (ry > 0.05) {
        ctx.beginPath();
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(0, topY, BEAD_HOLE_RATIO, ryIn, 0, 0, Math.PI * 2, true);

        ctx.fillStyle = baseFill;
        ctx.fill("evenodd");
        ctx.fillStyle = topCapGrad;
        ctx.fill("evenodd");

        // Crisp subtle top bevel contour
        ctx.beginPath();
        ctx.ellipse(0, topY, 1, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.22)" : "rgba(17,17,17,0.18)";
        ctx.lineWidth = 0.055;
        ctx.stroke();

        // Specular bevel highlight arc on top-left outer lip
        ctx.beginPath();
        ctx.ellipse(0, topY, 0.89, ry * 0.89, 0, Math.PI * 1.05, Math.PI * 1.72);
        ctx.strokeStyle = isDarkTheme ? "rgba(255,255,255,0.44)" : "rgba(255,255,255,0.72)";
        ctx.lineWidth = 0.095;
        ctx.lineCap = "round";
        ctx.stroke();

        // Inner hole lip crisp rim + subtle bottom-right plastic catchlight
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

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const activeCfg = getEditorialTheme(themeIdRef.current);
      const pageBgRgb = hexToRgbTuple(activeCfg.pageBg);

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
        ctx.strokeStyle = activeCfg.rippleColor;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Update physics & smooth theme color transitions + draw 3D beads
      const colorLerp = Math.min(1, 0.085 * dt);
      for (const bead of beadsRef.current) {
        bead.r += (bead.tr - bead.r) * colorLerp;
        bead.g += (bead.tg - bead.g) * colorLerp;
        bead.b += (bead.tb - bead.b) * colorLerp;

        if (dt > 0) {
          bead.swayPhase += bead.swaySpeed * dt;
          const swayVx = Math.sin(bead.swayPhase) * bead.swayAmp;

          bead.vx *= Math.pow(0.962, dt);
          bead.vy += (bead.baseVy - bead.vy) * Math.min(1, 0.032 * dt);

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
            bead.vy = bead.baseVy;
          } else if (bead.y < -pad * 2.5) {
            bead.y = -pad;
            bead.vy = Math.abs(bead.vy) * 0.35 + bead.baseVy;
          }
          if (bead.x < -pad) bead.x = width + pad;
          else if (bead.x > width + pad) bead.x = -pad;
        }

        drawBead(bead, activeCfg.isDark, pageBgRgb);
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
      const desired = targetBeadCount();
      if (Math.abs(beadsRef.current.length - desired) > 6) {
        seedBeads();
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
      stopLoop();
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
