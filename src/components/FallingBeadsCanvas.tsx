"use client";

import { useEffect, useRef } from "react";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  EDITORIAL_THEMES,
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

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/**
 * Interactive 60fps HiDPI Falling 3D Cylindrical Donut Beads Canvas
 * - Fullscreen fixed overlay (pointer-events: none; listens on window so clicks/scrolls are never blocked)
 * - Depth-parallax cylindrical donut beads with hollow bore, inner bore shadow, perspective tilt & specular rim
 * - Mouse/Touch brush (100px radius) + Click shockwave (180px radius + minimal ripple)
 * - Smooth RGB color interpolation on theme switch
 */
export default function FallingBeadsCanvas({ themeId }: FallingBeadsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeIdRef = useRef<EditorialThemeId>(themeId);
  const beadsRef = useRef<BeadParticle[]>([]);

  // Update target colors smoothly whenever theme changes (zero canvas teardown)
  useEffect(() => {
    themeIdRef.current = themeId;
    const palette = EDITORIAL_THEMES[themeId].beadColors.map(hexToRgbTuple);
    for (const bead of beadsRef.current) {
      const [tr, tg, tb] = palette[bead.colorIndex % palette.length];
      bead.tr = tr;
      bead.tg = tg;
      bead.tb = tb;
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

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const ripples: ShockwaveRipple[] = [];

    const createBead = (randomY: boolean, idx: number): BeadParticle => {
      const depth = (idx % 3) as 0 | 1 | 2;
      const palette = EDITORIAL_THEMES[themeIdRef.current].beadColors.map(hexToRgbTuple);
      const colorIndex = idx % 12;
      const [r, g, b] = palette[colorIndex % palette.length];

      // Depth parallax sizing & weight
      const radius =
        depth === 0
          ? 5.2 + Math.random() * 2.2
          : depth === 1
            ? 7.8 + Math.random() * 2.8
            : 10.6 + Math.random() * 3.4;

      const baseVy =
        depth === 0
          ? 0.28 + Math.random() * 0.22
          : depth === 1
            ? 0.48 + Math.random() * 0.34
            : 0.72 + Math.random() * 0.44;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 3 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 0.16,
        vy: baseVy,
        baseVy,
        radius,
        depth,
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 0.016,
        tilt: Math.random() * Math.PI,
        tiltVel: (Math.random() - 0.5) * 0.018,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.012,
        swayAmp: 0.14 + depth * 0.08,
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
      // Sort back-to-front by depth for clean parallax overlap
      next.sort((a, b) => a.depth - b.depth);
      beadsRef.current = next;
    };
    seedBeads();

    // Pointer brush velocity tracking
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let lastPointerTs = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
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
      const pvx = ((px - lastPointerX) / dtMs) * 16;
      const pvy = ((py - lastPointerY) / dtMs) * 16;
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

          // Push along pointer velocity vector + gentle radial deflection
          bead.vx += (pvx * 0.24 + nx * Math.min(speed, 14) * 0.16) * falloff * depthFactor;
          bead.vy += (pvy * 0.22 + ny * Math.min(speed, 14) * 0.14) * falloff * depthFactor;
          bead.rotVel += (pvx >= 0 ? 1 : -1) * Math.min(speed * 0.014, 0.22) * falloff;
          bead.tiltVel += Math.min(speed * 0.012, 0.18) * falloff;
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
      // Only trigger empty-space shockwave when user is not clicking interactive controls/modals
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

          bead.vx += nx * impulse;
          bead.vy += ny * impulse - 1.2 * falloff;
          bead.rotVel += (nx >= 0 ? 1 : -1) * (0.14 + Math.random() * 0.14) * falloff;
          bead.tiltVel += (0.12 + Math.random() * 0.12) * falloff;
          affected++;
        }
      }

      if (affected > 0) {
        audioAsmr.playPlasticClick(0.65);
      }
    };

    const drawBead = (bead: BeadParticle, isDarkTheme: boolean) => {
      const r = bead.radius;
      const holeR = r * 0.42;
      const cosTilt = Math.cos(bead.tilt);
      const sinTilt = Math.sin(bead.tilt);
      // Perspective squash along Y simulating 3D cylindrical bead tumble
      const squash = 0.44 + 0.56 * Math.abs(cosTilt);
      const barrelOffset = r * 0.54 * sinTilt;

      const rr = clampByte(bead.r);
      const gg = clampByte(bead.g);
      const bb = clampByte(bead.b);

      const darkWall = `rgb(${clampByte(rr * 0.72)}, ${clampByte(gg * 0.72)}, ${clampByte(bb * 0.74)})`;
      const boreShadow = `rgb(${clampByte(rr * 0.48)}, ${clampByte(gg * 0.48)}, ${clampByte(bb * 0.52)})`;
      const mainFace = `rgb(${rr}, ${gg}, ${bb})`;
      const rimStroke = isDarkTheme ? "rgba(255,255,255,0.22)" : "rgba(17,17,17,0.16)";
      const highlightStroke = isDarkTheme ? "rgba(255,255,255,0.44)" : "rgba(255,255,255,0.72)";

      const alpha = bead.depth === 0 ? 0.36 : bead.depth === 1 ? 0.64 : 0.88;

      ctx.save();
      ctx.translate(bead.x, bead.y);
      ctx.rotate(bead.rot);
      ctx.globalAlpha = alpha;

      // 1. Extruded 3D cylinder barrel wall (shifted opposite to viewing face)
      if (Math.abs(barrelOffset) > 0.35) {
        ctx.beginPath();
        ctx.ellipse(0, barrelOffset, r, r * squash, 0, 0, Math.PI * 2);
        ctx.ellipse(0, barrelOffset, holeR, holeR * squash, 0, 0, Math.PI * 2, true);
        ctx.fillStyle = darkWall;
        ctx.fill("evenodd");
      }

      // 2. Inner bore depth shadow visible through the center hole
      ctx.beginPath();
      ctx.ellipse(0, barrelOffset * 0.55, holeR * 1.03, holeR * squash * 1.03, 0, 0, Math.PI * 2);
      ctx.fillStyle = boreShadow;
      ctx.globalAlpha = alpha * 0.42;
      ctx.fill();

      // 3. Main top circular/elliptical donut face (true hollow hole via evenodd)
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * squash, 0, 0, Math.PI * 2);
      ctx.ellipse(0, 0, holeR, holeR * squash, 0, 0, Math.PI * 2, true);
      ctx.fillStyle = mainFace;
      ctx.fill("evenodd");

      // Crisp 1px outer editorial contour
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * squash, 0, 0, Math.PI * 2);
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = bead.depth === 2 ? 1.05 : 0.75;
      ctx.stroke();

      // Inner hole crisp rim shadow
      ctx.beginPath();
      ctx.ellipse(0, 0, holeR, holeR * squash, 0, 0, Math.PI * 2);
      ctx.strokeStyle = isDarkTheme ? "rgba(0,0,0,0.45)" : "rgba(17,17,17,0.22)";
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Delicate specular highlight arc along top-left bevel
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.82, r * squash * 0.82, 0, Math.PI * 1.08, Math.PI * 1.66);
      ctx.strokeStyle = highlightStroke;
      ctx.lineWidth = bead.depth === 2 ? 1.25 : 0.85;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.restore();
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const activeCfg = EDITORIAL_THEMES[themeIdRef.current];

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
        // Smooth color transition on theme switch
        bead.r += (bead.tr - bead.r) * colorLerp;
        bead.g += (bead.tg - bead.g) * colorLerp;
        bead.b += (bead.tb - bead.b) * colorLerp;

        if (dt > 0) {
          bead.swayPhase += bead.swaySpeed * dt;
          const swayVx = Math.sin(bead.swayPhase) * bead.swayAmp;

          // Air resistance damping back toward natural falling terminal velocity
          bead.vx *= Math.pow(0.962, dt);
          bead.vy += (bead.baseVy - bead.vy) * Math.min(1, 0.032 * dt);

          bead.x += (bead.vx + swayVx) * dt;
          bead.y += bead.vy * dt;

          // Rotational inertia damping
          bead.rot += bead.rotVel * dt;
          bead.tilt += bead.tiltVel * dt;
          bead.rotVel *= Math.pow(0.982, dt);
          bead.tiltVel *= Math.pow(0.982, dt);

          // Keep a gentle baseline tumble
          if (Math.abs(bead.rotVel) < 0.008) {
            bead.rotVel += (bead.rotVel >= 0 ? 1 : -1) * 0.0005 * dt;
          }
          if (Math.abs(bead.tiltVel) < 0.009) {
            bead.tiltVel += (bead.tiltVel >= 0 ? 1 : -1) * 0.0005 * dt;
          }

          // Wrap softly around viewport boundaries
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

        drawBead(bead, activeCfg.isDark);
      }
    };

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
