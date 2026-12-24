"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Maximize2,
  MoveHorizontal,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TUTORIAL_STEPS } from "@/lib/perlerData";
import type { StepVisualType } from "@/lib/types";
import ThreeStepPreview from "./ThreeStepPreview";

function normalizeRelativeAngle(deg: number): number {
  return ((((deg % 360) + 540) % 360) - 180);
}

/**
 * Step-specific isometric 3D SVG artwork matching all 6 Iron-on Perler Bead phases.
 */
function StepCard3DIllustration({ visualType }: { visualType: StepVisualType }) {
  switch (visualType) {
    case "prep":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Isometric Empty Pegboard */}
          <polygon points="36,78 118,46 184,78 102,112" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="36,78 102,112 102,120 36,86" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="102,112 184,78 184,86 102,120" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const px = 64 + c * 18 + r * 14;
              const py = 74 - c * 6 + r * 7;
              return <circle key={`${r}-${c}`} cx={px} cy={py} r="2.2" fill="#64748B" />;
            })
          )}
          {/* Tweezers */}
          <path d="M170 22 L205 66 M178 20 L208 64" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          {/* Sorted Colorful Beads */}
          {[
            [205, 86, "#FDE047"],
            [219, 94, "#EC4899"],
            [198, 102, "#06B6D4"],
            [214, 108, "#34D399"],
          ].map(([cx, cy, fill], i) => (
            <g key={i}>
              <circle cx={cx as number} cy={cy as number} r="7.5" fill={fill as string} stroke="#0F172A" strokeWidth="1.3" />
              <circle cx={cx as number} cy={cy as number} r="2.5" fill="#FFFFFF" />
            </g>
          ))}
        </svg>
      );

    case "place":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Pegboard */}
          <polygon points="40,76 120,42 200,76 120,112" fill="#F8FAFC" stroke="#06B6D4" strokeWidth="2" />
          <polygon points="40,76 120,112 120,120 40,84" fill="#CFFAFE" stroke="#06B6D4" strokeWidth="1.5" />
          <polygon points="120,112 200,76 200,84 120,120" fill="#A5F3FC" stroke="#06B6D4" strokeWidth="1.5" />
          {/* Plastic pins in empty top-right holes */}
          {[
            [118, 56],
            [138, 64],
            [158, 72],
            [100, 64],
          ].map(([px, py], i) => (
            <line key={i} x1={px} y1={py} x2={px} y2={py - 7} stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
          ))}
          {/* Half-placed colorful beads on front/left pegs */}
          {[
            [82, 74, "#EC4899"],
            [100, 82, "#FDE047"],
            [118, 90, "#06B6D4"],
            [136, 82, "#34D399"],
            [118, 74, "#EC4899"],
          ].map(([cx, cy, fill], i) => (
            <g key={i}>
              <ellipse cx={cx as number} cy={cy as number} rx="7.5" ry="5.5" fill={fill as string} stroke="#0F172A" strokeWidth="1.3" />
              <ellipse cx={cx as number} cy={cy as number} rx="2.5" ry="1.8" fill="#FFFFFF" />
            </g>
          ))}
          {/* Tweezers placing a bead */}
          <path d="M150 20 L138 56 M158 22 L142 56" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="139" cy="58" r="6.5" fill="#F97316" stroke="#0F172A" strokeWidth="1.3" />
          <circle cx="139" cy="58" r="2" fill="#FFFFFF" />
        </svg>
      );

    case "paper":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Tray + Full Bead Pattern Underneath */}
          <polygon points="44,80 120,48 196,80 120,114" fill="#F8FAFC" stroke="#EC4899" strokeWidth="1.8" />
          {[
            [92, 76, "#EC4899"],
            [110, 68, "#FDE047"],
            [128, 76, "#06B6D4"],
            [146, 82, "#34D399"],
            [110, 84, "#EC4899"],
            [126, 92, "#F97316"],
            [108, 98, "#C084FC"],
          ].map(([cx, cy, fill], i) => (
            <ellipse key={i} cx={cx as number} cy={cy as number} rx="7" ry="5" fill={fill as string} />
          ))}
          {/* Translucent Parchment Paper Overhanging Tray */}
          <polygon
            points="32,68 122,30 208,68 118,106"
            fill="#FFFFFF"
            fillOpacity="0.78"
            stroke="#EC4899"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x="120" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9D174D">
            กระดาษรองรีดโปร่งแสง
          </text>
        </svg>
      );

    case "iron":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Warm Heat Glow under Parchment */}
          <ellipse cx="120" cy="84" rx="58" ry="24" fill="#FDBA74" fillOpacity="0.55" />
          <polygon points="38,80 120,46 202,80 120,116" fill="#FFFFFF" fillOpacity="0.85" stroke="#F97316" strokeWidth="2" />
          {/* Sleek Craft Iron */}
          <path d="M84 72 H158 L142 54 H96 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.6" />
          <path d="M90 56 H148 L138 32 H102 Z" fill="#F97316" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M104 32 C104 18 136 18 136 32" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          {/* Subtle Heat Waves */}
          <path d="M62 48 Q68 40 62 32 M176 48 Q182 40 176 32" fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "flip":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Flat Fused Piece + Parchment Below */}
          <polygon points="44,90 120,62 196,90 120,118" fill="#FEF3C7" stroke="#10B981" strokeWidth="2" />
          {/* Heavy Hardcover Book */}
          <polygon points="64,66 126,42 184,64 122,90" fill="#06B6D4" stroke="#0F172A" strokeWidth="1.8" />
          <polygon points="64,66 122,90 122,104 64,80" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <polygon points="122,90 184,64 184,78 122,104" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.6" />
          {/* Downward Pressing Arrow */}
          <path d="M120 14 V34 M112 27 L120 35 L128 27" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "finish":
      return (
        <svg viewBox="0 0 240 138" className="h-32 w-full" aria-hidden="true">
          {/* Empty Pegboard Below */}
          <polygon points="44,96 120,68 196,96 120,124" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle key={`${r}-${c}`} cx={94 + c * 18 + r * 10} cy={92 + r * 6 - c * 4} r="2" fill="#94A3B8" />
            ))
          )}
          {/* Fused Solid Piece Floating Above + Keyring */}
          <g transform="translate(0, -14)">
            <circle cx="150" cy="40" r="10" fill="none" stroke="#FACC15" strokeWidth="3.5" />
            <path
              d="M120 78 C98 66 86 52 98 38 C108 28 120 38 120 44 C120 38 132 28 142 38 C154 52 142 66 120 78 Z"
              fill="#EC4899"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <circle cx="109" cy="48" r="3" fill="#FDE047" />
            <circle cx="120" cy="56" r="3" fill="#06B6D4" />
            <circle cx="131" cy="48" r="3" fill="#34D399" />
          </g>
        </svg>
      );
  }
}

export default function TutorialCarouselRing() {
  const total = TUTORIAL_STEPS.length;
  const stepAngle = 360 / total; // 60 deg per step

  const [activeIndex, setActiveIndex] = useState(0);
  const [renderAngle, setRenderAngle] = useState(0);
  const [motionBlurPx, setMotionBlurPx] = useState(0);
  const [tiltSkewDeg, setTiltSkewDeg] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const angleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragMovedPxRef = useRef(0);
  const lastWheelTsRef = useRef(0);

  const current = TUTORIAL_STEPS[activeIndex];

  // Physics / Momentum animation loop with smooth snap
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);

      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.12) {
          angleRef.current += velocityRef.current;
          velocityRef.current *= 0.89;
          targetAngleRef.current = Math.round(angleRef.current / stepAngle) * stepAngle;
        } else {
          velocityRef.current = 0;
          const diff = targetAngleRef.current - angleRef.current;
          angleRef.current += diff * 0.16;
          if (Math.abs(diff) < 0.04) {
            angleRef.current = targetAngleRef.current;
          }
        }
      }

      const speed = Math.abs(velocityRef.current) + Math.abs(targetAngleRef.current - angleRef.current) * 0.12;
      setRenderAngle(angleRef.current);
      setMotionBlurPx(speed > 1.8 ? Math.min(2.4, (speed - 1.8) * 0.18) : 0);
      setTiltSkewDeg(Math.max(-6, Math.min(6, velocityRef.current * 0.45)));

      const snappedIdx = (((Math.round(-angleRef.current / stepAngle) % total) + total) % total);
      setActiveIndex((prev) => (prev === snappedIdx ? prev : snappedIdx));
    };

    tick();
    return () => window.cancelAnimationFrame(rafId);
  }, [stepAngle, total]);

  const snapToStepIndex = useCallback(
    (nextIdx: number) => {
      const normalized = ((nextIdx % total) + total) % total;
      const currentSnapAngle = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
      const curIdx = (((Math.round(-currentSnapAngle / stepAngle) % total) + total) % total);
      let deltaIdx = normalized - curIdx;
      if (deltaIdx > total / 2) deltaIdx -= total;
      if (deltaIdx < -total / 2) deltaIdx += total;
      velocityRef.current = -deltaIdx * 5.2;
      targetAngleRef.current = currentSnapAngle - deltaIdx * stepAngle;
    },
    [stepAngle, total]
  );

  const goPrev = useCallback(() => {
    const curIdx = (((Math.round(-targetAngleRef.current / stepAngle) % total) + total) % total);
    snapToStepIndex(curIdx - 1);
  }, [snapToStepIndex, stepAngle, total]);

  const goNext = useCallback(() => {
    const curIdx = (((Math.round(-targetAngleRef.current / stepAngle) % total) + total) % total);
    snapToStepIndex(curIdx + 1);
  }, [snapToStepIndex, stepAngle, total]);

  // Keyboard navigation + Esc for Fullscreen Modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Escape" && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goPrev, goNext, modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const savedY = window.scrollY;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      html.style.overflow = prevHtmlOverflow || "auto";
      body.style.overflow = prevBodyOverflow || "auto";
      window.scrollTo({ top: savedY, behavior: "instant" });
    };
  }, [modalOpen]);

  const handleStageWheel = (e: React.WheelEvent) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    const now = Date.now();
    if (now - lastWheelTsRef.current < 160) return;
    lastWheelTsRef.current = now;
    if (delta > 0) goNext();
    else goPrev();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button[data-nav-btn='true']")) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragMovedPxRef.current = 0;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragLastXRef.current;
    dragLastXRef.current = e.clientX;
    dragMovedPxRef.current += Math.abs(dx);
    angleRef.current += dx * 0.24;
    velocityRef.current = dx * 0.22;
    targetAngleRef.current = Math.round(angleRef.current / stepAngle) * stepAngle;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    targetAngleRef.current = Math.round((angleRef.current + velocityRef.current * 4) / stepAngle) * stepAngle;
  };

  const openModal = () => {
    setModalZoom(1);
    setModalOpen(true);
  };

  return (
    <section
      id="tutorial"
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12"
      aria-label="ขั้นตอนทำเม็ดบีดรีดร้อน 3D Curved Cylinder Carousel"
    >
      {/* Section Header */}
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/95 px-4 py-1.5 text-xs font-bold text-slate-900 shadow-xs">
          <MoveHorizontal className="h-3.5 w-3.5 text-cyan-600" />
          3D Curved Cylinder Carousel • ลาก/ปัดซ้าย-ขวา, หมุนลูกกลิ้ง หรือกดลูกศรคีย์บอร์ด
        </span>
        <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          ขั้นตอนทำเม็ดบีดรีดร้อนทั้ง 6 ขั้นตอน
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-[1.7] text-slate-700">
          หมุนชมการ์ด 3 มิติแบบวงแหวนพาโนรามา คลิกที่การ์ดตรงกลางเพื่อขยายดูโมเดล 3D และวิธีทำละเอียดเต็มหน้าจอ
        </p>
      </div>

      {/* Horizontal 3D Curved Panoramic Cylinder Stage */}
      <div
        onWheel={handleStageWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-carousel-step={current.step}
        style={{ perspective: "1350px" }}
        className="glass-card relative mx-auto flex h-[430px] w-full select-none items-center justify-center overflow-hidden rounded-3xl px-2 cursor-grab active:cursor-grabbing sm:h-[465px]"
      >
        {/* Subtle Panoramic Horizon Track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-8 h-6 rounded-full bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent blur-md"
        />

        {/* Preserve-3D Horizontal Cylinder Ring */}
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `skewX(${tiltSkewDeg * 0.35}deg)`,
            filter: motionBlurPx > 0 ? `blur(${motionBlurPx}px)` : "none",
          }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {TUTORIAL_STEPS.map((item, idx) => {
            const relDeg = normalizeRelativeAngle(idx * stepAngle + renderAngle);
            const rad = (relDeg * Math.PI) / 180;
            const xOffset = Math.sin(rad) * 355;
            const zDepth = Math.cos(rad) * 240 - 240;
            const curveRotateY = -relDeg * 0.65;
            const scale = 0.72 + Math.max(0, Math.cos(rad)) * 0.32;
            const opacity = Math.cos(rad) < -0.25 ? 0.16 : 0.42 + Math.max(0, Math.cos(rad)) * 0.58;
            const isCenterActive = idx === activeIndex;
            const zIndex = Math.round(50 + Math.cos(rad) * 40);

            return (
              <div
                key={item.step}
                role="button"
                tabIndex={isCenterActive ? 0 : -1}
                aria-current={isCenterActive ? "step" : undefined}
                aria-label={`ขั้นตอนที่ ${item.step}: ${item.title}`}
                onClick={() => {
                  if (dragMovedPxRef.current > 12) return;
                  if (isCenterActive) {
                    openModal();
                  } else {
                    snapToStepIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isCenterActive) openModal();
                    else snapToStepIndex(idx);
                  }
                }}
                style={{
                  zIndex,
                  opacity,
                  transform: `translate3d(${xOffset}px, 0px, ${zDepth}px) rotateY(${curveRotateY}deg) scale(${scale})`,
                  transformStyle: "preserve-3d",
                }}
                className={`absolute flex h-[345px] w-[285px] cursor-pointer flex-col justify-between rounded-3xl border-2 bg-white p-5 transition-shadow duration-300 sm:h-[375px] sm:w-[340px] sm:p-6 ${
                  isCenterActive
                    ? "candy-shadow border-slate-950 ring-4 ring-pink-200/70"
                    : "border-slate-200/90 shadow-md hover:border-slate-400"
                }`}
              >
                {/* Curved Top Gloss Highlight */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: item.accentHex }}
                    className="rounded-full border border-slate-900/15 px-3 py-1 font-mono-code text-xs font-extrabold tracking-wider text-slate-950 tabular-nums"
                  >
                    STEP 0{item.step}
                  </span>
                  {isCenterActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-950 px-2.5 py-1 text-[10px] font-bold text-white">
                      <Maximize2 className="h-3 w-3" />
                      คลิกเปิดเต็มจอ
                    </span>
                  ) : (
                    <span className="font-mono-code text-[11px] font-semibold text-slate-500">
                      {item.shortLabel}
                    </span>
                  )}
                </div>

                {/* Step-Specific Isometric 3D Artwork */}
                <div className="my-1 rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 via-white to-amber-50/50 p-2">
                  <StepCard3DIllustration visualType={item.visualType} />
                </div>

                {/* Step Title & Body */}
                <div>
                  <h3 className="font-heading text-base font-bold text-slate-950 sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-[1.7] text-slate-700">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Left & Right Carousel Navigation Buttons */}
        <button
          type="button"
          data-nav-btn="true"
          onClick={goPrev}
          aria-label="ขั้นตอนก่อนหน้า"
          className="candy-shadow absolute left-3 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-950 transition hover:scale-105 hover:bg-slate-950 hover:text-white sm:left-5"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          data-nav-btn="true"
          onClick={goNext}
          aria-label="ขั้นตอนถัดไป"
          className="candy-shadow absolute right-3 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-950 transition hover:scale-105 hover:bg-slate-950 hover:text-white sm:right-5"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Bottom Step Indicator Bar & Expand CTA */}
      <div className="glass-card mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {TUTORIAL_STEPS.map((s, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => snapToStepIndex(idx)}
                className={`cursor-pointer rounded-xl px-2.5 py-1 font-mono-code text-xs font-bold tabular-nums transition ${
                  active
                    ? "bg-slate-950 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                0{s.step} · {s.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-pink-600 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
        >
          <Sparkles className="h-3.5 w-3.5" />
          เปิดคู่มือ & โมเดล 3D เต็มหน้าจอ (STEP 0{current.step})
        </button>
      </div>

      {/* Fullscreen Interactive 3D Modal (Portaled to document.body above all stacking contexts) */}
      {mounted &&
        modalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`รายละเอียดขั้นตอนที่ ${current.step}: ${current.title}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
          <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/40 bg-white shadow-2xl lg:flex-row">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="ปิดหน้าต่างเต็มจอ"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-white shadow-md transition hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left: Large Zoomable Three.js 3D Model */}
            <div className="relative flex min-h-[290px] flex-1 flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-cyan-50 to-pink-50 p-6 lg:min-h-[540px]">
              <ThreeStepPreview
                visualType={current.visualType}
                accentHex={current.accentHex}
                zoomLevel={modalZoom}
                interactive
                className="h-[260px] w-full sm:h-[400px]"
              />

              <div className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-1.5 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-700">
                  ลากเมาส์เพื่อหมุนดู 3D • ซูม:
                </span>
                <button
                  type="button"
                  onClick={() => setModalZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                  aria-label="ซูมออก"
                  className="cursor-pointer rounded-lg p-1 text-slate-800 hover:bg-slate-100"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[44px] text-center font-mono-code text-xs font-bold text-slate-900 tabular-nums">
                  {Math.round(modalZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setModalZoom((z) => Math.min(1.9, Number((z + 0.15).toFixed(2))))}
                  aria-label="ซูมเข้า"
                  className="cursor-pointer rounded-lg p-1 text-slate-800 hover:bg-slate-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalZoom(1)}
                  aria-label="รีเซ็ตมุมซูม"
                  className="cursor-pointer rounded-lg p-1 text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Detailed Bullet Guide + Mint Tip + Soft Orange Warning */}
            <div className="flex w-full flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:w-[460px]">
              <div>
                <span
                  style={{ backgroundColor: current.accentHex }}
                  className="inline-block rounded-full px-3 py-1 font-mono-code text-xs font-bold text-slate-950"
                >
                  STEP 0{current.step} / 0{total}
                </span>
                <h3 className="mt-3 font-heading text-2xl font-bold text-slate-950">
                  {current.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.7] text-slate-800">{current.description}</p>

                {/* Bullet Points Checklist */}
                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-950">
                    <CheckCircle2 className="h-4 w-4 text-cyan-600" />
                    วิธีทำทีละขั้นตอน:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-[1.7] text-slate-800">
                    {current.bulletSteps.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-900" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tools */}
                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-950">
                    <Wrench className="h-3.5 w-3.5 text-pink-600" />
                    อุปกรณ์ที่ใช้:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {current.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Mint Green Tip Box */}
                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs leading-[1.7] text-emerald-950">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div>
                    <strong className="font-bold">เคล็ดลับ:</strong> {current.tip}
                  </div>
                </div>

                {/* Soft Orange Warning Box */}
                {current.warning && (
                  <div className="mt-3 flex items-start gap-2 rounded-2xl border border-orange-300 bg-orange-50 p-3.5 text-xs leading-[1.7] text-orange-950">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                    <div>
                      <strong className="font-bold">คำเตือน:</strong> {current.warning}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                  ก่อนหน้า
                </button>
                <span className="font-mono-code text-xs text-slate-600">กด Esc เพื่อปิด</span>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  ถัดไป
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
