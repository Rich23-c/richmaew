"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Maximize2,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { audioAsmr } from "@/lib/audioAsmr";
import { TUTORIAL_STEPS } from "@/lib/perlerData";
import type { StepOverride } from "@/lib/siteConfig";
import type { StepVisualType } from "@/lib/types";
import ThreeStepPreview, { renderAllStepSnapshots } from "./ThreeStepPreview";

function normalizeRelativeAngle(deg: number): number {
  return ((((deg % 360) + 540) % 360) - 180);
}

/**
 * Detailed isometric 3D SVG artwork matching all 6 Iron-on Perler Bead steps.
 */
function StepCard3DIllustration({ visualType }: { visualType: StepVisualType }) {
  const heartGrid: string[][] = [
    ["", "#EC4899", "", "#EC4899", ""],
    ["#EC4899", "#F9A8D4", "#FFFFFF", "#FDE047", "#EC4899"],
    ["#EC4899", "#FDE047", "#34D399", "#06B6D4", "#EC4899"],
    ["", "#EC4899", "#06B6D4", "#EC4899", ""],
    ["", "", "#EC4899", "", ""],
  ];

  const isoPt = (r: number, c: number, ox = 120, oy = 46) => ({
    x: ox + (c - r) * 14,
    y: oy + (c + r) * 7.5,
  });

  switch (visualType) {
    case "prep":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          <defs>
            <filter id="softDrop1" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.14" />
            </filter>
          </defs>
          {/* Clear 5x5 Pegboard */}
          <g filter="url(#softDrop1)">
            <polygon points="32,80 100,44 168,80 100,118" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" />
            <polygon points="32,80 100,118 100,124 32,86" fill="#E2E8F0" />
            <polygon points="100,118 168,80 168,86 100,124" fill="#CBD5E1" />
          </g>
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const { x, y } = isoPt(r, c, 100, 56);
              return <line key={`${r}-${c}`} x1={x} y1={y} x2={x} y2={y - 4.5} stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />;
            })
          )}
          {/* 4-Compartment Organizer Tray */}
          <g filter="url(#softDrop1)">
            <polygon points="164,54 208,32 246,54 202,76" fill="#E0F2FE" fillOpacity="0.88" stroke="#38BDF8" strokeWidth="1.5" />
            <line x1="186" y1="43" x2="224" y2="65" stroke="#38BDF8" strokeWidth="1.2" />
            <line x1="183" y1="65" x2="227" y2="43" stroke="#38BDF8" strokeWidth="1.2" />
            <circle cx="195" cy="54" r="4" fill="#FDE047" />
            <circle cx="206" cy="46" r="4" fill="#EC4899" />
            <circle cx="216" cy="54" r="4" fill="#06B6D4" />
            <circle cx="204" cy="63" r="4" fill="#34D399" />
          </g>
          {/* Precision Tweezers */}
          <path d="M180 90 L226 106 L184 96 Z" fill="#334155" />
          <line x1="178" y1="92" x2="228" y2="106" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "place":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          <polygon points="48,80 128,38 208,80 128,124" fill="#F8FAFC" stroke="#06B6D4" strokeWidth="1.8" />
          <polygon points="48,80 128,124 128,130 48,86" fill="#CFFAFE" />
          <polygon points="128,124 208,80 208,86 128,130" fill="#A5F3FC" />
          {heartGrid.map((row, r) =>
            row.map((hex, c) => {
              const { x, y } = isoPt(r, c, 128, 52);
              if (!hex || (r <= 1 && c >= 3)) {
                return <line key={`${r}-${c}`} x1={x} y1={y} x2={x} y2={y - 5.5} stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />;
              }
              return (
                <g key={`${r}-${c}`}>
                  <ellipse cx={x} cy={y} rx="6.2" ry="4.4" fill={hex} stroke="#0F172A" strokeWidth="0.9" />
                  <ellipse cx={x} cy={y - 0.5} rx="2" ry="1.3" fill="#FFFFFF" />
                </g>
              );
            })
          )}
          {/* Precision Tweezers dropping a pink bead */}
          <path d="M196 18 L166 56 M204 22 L170 57" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="167" cy="59" rx="6.2" ry="4.4" fill="#EC4899" stroke="#0F172A" strokeWidth="1" />
          <ellipse cx="167" cy="58.5" rx="2" ry="1.3" fill="#FFFFFF" />
        </svg>
      );

    case "paper":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          <polygon points="48,84 128,42 208,84 128,128" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
          {heartGrid.map((row, r) =>
            row.map((hex, c) => {
              if (!hex) return null;
              const { x, y } = isoPt(r, c, 128, 56);
              return <ellipse key={`${r}-${c}`} cx={x} cy={y} rx="6" ry="4.2" fill={hex} />;
            })
          )}
          {/* Curved Translucent Parchment Sheet */}
          <path
            d="M34 72 L128 24 L224 72 Q178 96 128 118 Q78 96 34 72 Z"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke="#EC4899"
            strokeWidth="2"
            strokeDasharray="6 3"
          />
          <rect x="86" y="64" width="84" height="18" rx="9" fill="#FDF2F8" stroke="#F472B6" strokeWidth="1" />
          <text x="128" y="76" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9D174D">
            กระดาษไขโปร่งแสง
          </text>
        </svg>
      );

    case "iron":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          <defs>
            <radialGradient id="ironGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FB923C" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
            </radialGradient>
          </defs>
          <polygon points="40,94 130,52 220,94 130,136" fill="#FFFFFF" fillOpacity="0.86" stroke="#F97316" strokeWidth="1.8" />
          <ellipse cx="132" cy="94" rx="56" ry="22" fill="url(#ironGlow)" />
          {/* Rear Power Cord */}
          <path d="M88 68 C70 64 58 76 48 86" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="82" y="63" width="11" height="7" rx="3" fill="#0F172A" transform="rotate(-14 82 63)" />
          {/* Sleek Sloped Dry Iron Profile (Facing Right-Front) */}
          <path d="M88 84 Q138 90 184 84 L177 77 H91 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" />
          <path d="M90 77 L95 56 Q135 58 176 77 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.4" />
          <path d="M98 58 Q132 60 165 73 L156 54 Q124 48 100 52 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="1.3" />
          {/* Swept Ergonomic Handle + Slate Grip */}
          <path d="M100 54 C96 28 142 26 154 56" fill="none" stroke="#F8FAFC" strokeWidth="8" strokeLinecap="round" />
          <path d="M100 54 C96 28 142 26 154 56" fill="none" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M106 37 C118 30 134 31 144 39" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          {/* Dial & Warm Heat Waves */}
          <ellipse cx="126" cy="54" rx="8" ry="4" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="156" cy="69" r="2.2" fill="#FDBA74" />
          <path d="M196 58 Q202 48 196 38 M206 64 Q212 54 206 44" fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "flip":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          <polygon points="48,96 130,58 212,96 130,134" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
          {/* Detailed Hardcover Book with spine & pages */}
          <polygon points="62,68 134,34 198,64 126,98" fill="#0284C7" stroke="#0F172A" strokeWidth="1.6" />
          <polygon points="62,68 126,98 126,114 62,84" fill="#0369A1" stroke="#0F172A" strokeWidth="1.5" />
          <polygon points="126,98 198,64 198,80 126,114" fill="#FFFBEB" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="132" y1="101" x2="194" y2="71" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="132" y1="106" x2="194" y2="76" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Coral Bookmark Ribbon */}
          <polygon points="154,84 162,80 164,102 156,100" fill="#F43F5E" />
          <path d="M130 12 V30 M122 23 L130 31 L138 23" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case "finish":
      return (
        <svg viewBox="0 0 260 148" className="h-32 w-full" aria-hidden="true">
          {/* Empty Pegboard Below */}
          <polygon points="56,104 130,70 204,104 130,138" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
          {/* Fused Solid Candy Heart Floating Above with Keyring */}
          <g transform="translate(0, -10)">
            <circle cx="164" cy="34" r="10" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
            <circle cx="152" cy="40" r="4" fill="none" stroke="#FACC15" strokeWidth="2.5" />
            <path
              d="M130 88 C102 72 88 54 102 38 C114 26 130 38 130 46 C130 38 146 26 158 38 C172 54 158 72 130 88 Z"
              fill="#EC4899"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <rect x="112" y="44" width="8" height="8" rx="3" fill="#F9A8D4" />
            <rect x="122" y="48" width="8" height="8" rx="3" fill="#FDE047" />
            <rect x="132" y="44" width="8" height="8" rx="3" fill="#34D399" />
            <rect x="122" y="60" width="8" height="8" rx="3" fill="#06B6D4" />
          </g>
        </svg>
      );
  }
}

interface TutorialCarouselRingProps {
  stepOverrides?: StepOverride[];
}

export default function TutorialCarouselRing({ stepOverrides }: TutorialCarouselRingProps) {
  const steps = useMemo(() => {
    return TUTORIAL_STEPS.map((base) => {
      const ov = stepOverrides?.find((o) => o.step === base.step);
      return {
        ...base,
        title: ov?.title?.trim() ? ov.title.trim() : base.title,
        description: ov?.description?.trim() ? ov.description.trim() : base.description,
        customImageUrl: ov?.imageUrl?.trim() ?? "",
      };
    });
  }, [stepOverrides]);

  const total = steps.length;
  const stepAngle = 360 / total; // 60 deg per step

  const [activeIndex, setActiveIndex] = useState(0);
  const [renderAngle, setRenderAngle] = useState(0);
  const [motionBlurPx, setMotionBlurPx] = useState(0);
  const [tiltSkewDeg, setTiltSkewDeg] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [stepSnapshots, setStepSnapshots] = useState<Partial<Record<StepVisualType, string>>>({});
  const [failedCustomImg, setFailedCustomImg] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    const id = window.requestAnimationFrame(() => {
      const snaps = renderAllStepSnapshots(
        TUTORIAL_STEPS.map((s) => ({
          visualType: s.visualType,
          accentHex: s.accentHex,
        })),
        580,
        350
      );
      if (Object.keys(snaps).length > 0) {
        setStepSnapshots(snaps);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const angleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragMovedPxRef = useRef(0);
  const lastWheelTsRef = useRef(0);

  const current = steps[activeIndex];

  // Physics / Momentum animation loop with smooth snap (pauses cleanly when tab is hidden)
  useEffect(() => {
    let rafId = 0;
    let isHidden = document.hidden;

    const tick = () => {
      if (isHidden) {
        rafId = 0;
        return;
      }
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

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!isHidden && !rafId) {
        tick();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    if (!isHidden) tick();
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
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

  // Keyboard navigation + Esc for Fullscreen Modal (ignores arrows when an external dialog like Ironing Timer is open)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!modalOpen && document.querySelector('[role="dialog"]')) return;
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
    audioAsmr.playPlasticClick(0.85);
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
        <p className="mb-2 font-mono-code text-[10.5px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
          FUSE BEADS · STEP-BY-STEP GUIDE
        </p>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] transition-colors duration-300 sm:text-4xl">
          ขั้นตอนการทำเม็ดบีดรีดร้อนทั้ง 6 ขั้นตอน
        </h2>
      </div>

      {/* Horizontal 3D Curved Panoramic Cylinder Stage */}
      <div
        onWheel={handleStageWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-carousel-step={current.step}
        data-no-shockwave="true"
        style={{ perspective: "1350px" }}
        className="editorial-surface relative mx-auto flex h-[430px] w-full select-none items-center justify-center overflow-hidden rounded-2xl px-2 cursor-grab active:cursor-grabbing sm:h-[465px]"
      >
        {/* Subtle Minimalist Horizon Track */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at center, var(--stage-glow) 0%, transparent 72%)",
          }}
          className="pointer-events-none absolute inset-x-10 bottom-8 h-6 rounded-full blur-md"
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
          {steps.map((item, idx) => {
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
                    audioAsmr.playPlasticClick(0.75);
                    snapToStepIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isCenterActive) openModal();
                    else {
                      audioAsmr.playPlasticClick(0.75);
                      snapToStepIndex(idx);
                    }
                  }
                }}
                style={{
                  zIndex,
                  opacity,
                  transform: `translate3d(${xOffset}px, 0px, ${zDepth}px) rotateY(${curveRotateY}deg) scale(${scale})`,
                  transformStyle: "preserve-3d",
                  boxShadow: isCenterActive
                    ? "0 20px 48px -20px rgba(0,0,0,0.28), 0 0 0 3px var(--accent-ring)"
                    : undefined,
                }}
                className={`absolute flex h-[345px] w-[285px] cursor-pointer flex-col justify-between rounded-2xl border bg-[var(--bg-card-solid)] p-5 transition-colors duration-300 sm:h-[375px] sm:w-[340px] sm:p-6 ${
                  isCenterActive
                    ? "border-[var(--accent-primary)]"
                    : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                {/* Minimalist Editorial Card Header */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 font-mono-code text-[11px] font-semibold tracking-wider tabular-nums ${
                      isCenterActive
                        ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)]"
                    }`}
                  >
                    STEP 0{item.step}
                  </span>
                  {isCenterActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-contrast)]">
                      <Maximize2 className="h-3 w-3" />
                      เปิดเต็มจอ
                    </span>
                  ) : (
                    <span className="font-mono-code text-[11px] font-medium text-[var(--text-muted)]">
                      {item.shortLabel}
                    </span>
                  )}
                </div>

                {/* Custom Admin Image or Real 3D Studio Render Snapshot (with instant vector fallback before WebGL paint) */}
                <div className="my-1 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1 sm:h-40">
                  {item.customImageUrl && !failedCustomImg[`${item.step}:${item.customImageUrl}`] ? (
                    <img
                      src={item.customImageUrl}
                      alt={`ภาพประกอบ ขั้นตอนที่ ${item.step}: ${item.title}`}
                      draggable={false}
                      onError={() =>
                        setFailedCustomImg((prev) => ({
                          ...prev,
                          [`${item.step}:${item.customImageUrl}`]: true,
                        }))
                      }
                      className="h-full w-full rounded-lg object-cover select-none"
                    />
                  ) : stepSnapshots[item.visualType] ? (
                    <img
                      src={stepSnapshots[item.visualType]}
                      alt={`ภาพจำลอง 3 มิติ ขั้นตอนที่ ${item.step}: ${item.title}`}
                      draggable={false}
                      className="h-full w-full scale-[1.06] object-contain drop-shadow-xs select-none"
                    />
                  ) : (
                    <StepCard3DIllustration visualType={item.visualType} />
                  )}
                </div>

                {/* Step Title & Body */}
                <div>
                  <h3 className="font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-[1.7] text-[var(--text-muted)]">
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
          onClick={() => {
            audioAsmr.playPlasticClick(0.75);
            goPrev();
          }}
          aria-label="ขั้นตอนก่อนหน้า"
          className="editorial-pill-surface absolute left-3 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] shadow-md transition hover:scale-105 hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] sm:left-5"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          data-nav-btn="true"
          onClick={() => {
            audioAsmr.playPlasticClick(0.75);
            goNext();
          }}
          aria-label="ขั้นตอนถัดไป"
          className="editorial-pill-surface absolute right-3 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] shadow-md transition hover:scale-105 hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] sm:right-5"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Step Indicator Bar & Expand CTA */}
      <div className="editorial-surface mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {steps.map((s, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  audioAsmr.playPlasticClick(0.75);
                  snapToStepIndex(idx);
                }}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono-code text-xs font-semibold tabular-nums transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          >
          <div className="editorial-modal relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl shadow-2xl lg:flex-row">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                audioAsmr.playPlasticClick(0.65);
                setModalOpen(false);
              }}
              aria-label="ปิดหน้าต่างเต็มจอ"
              className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm transition hover:border-[var(--border-strong)]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left: Large Zoomable Three.js 3D Model */}
            <div className="relative flex min-h-[290px] flex-1 flex-col items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 lg:min-h-[540px] lg:border-r lg:border-b-0">
              <ThreeStepPreview
                visualType={current.visualType}
                accentHex={current.accentHex}
                zoomLevel={modalZoom}
                interactive
                className="h-[260px] w-full sm:h-[400px]"
              />

              <div className="editorial-pill-surface mt-3 flex items-center gap-2 rounded-full px-3.5 py-1.5 shadow-sm">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  ลากเมาส์เพื่อหมุนดู 3D • ซูม:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.6);
                    setModalZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))));
                  }}
                  aria-label="ซูมออก"
                  className="cursor-pointer rounded-full p-1 text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[44px] text-center font-mono-code text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {Math.round(modalZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.6);
                    setModalZoom((z) => Math.min(1.9, Number((z + 0.15).toFixed(2))));
                  }}
                  aria-label="ซูมเข้า"
                  className="cursor-pointer rounded-full p-1 text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.6);
                    setModalZoom(1);
                  }}
                  aria-label="รีเซ็ตมุมซูม"
                  className="cursor-pointer rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Detailed Editorial Guide + Tip + Warning */}
            <div className="flex w-full flex-col justify-between overflow-y-auto bg-[var(--bg-card-solid)] p-6 sm:p-8 lg:w-[460px]">
              <div>
                <span className="inline-block rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono-code text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  STEP 0{current.step} / 0{total}
                </span>
                <h3 className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
                  {current.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.7] text-[var(--text-muted)]">{current.description}</p>

                {/* Bullet Points Checklist */}
                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                    <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" />
                    วิธีทำทีละขั้นตอน:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-[1.7] text-[var(--text-muted)]">
                    {current.bulletSteps.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tools */}
                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                    <Wrench className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                    อุปกรณ์ที่ใช้:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {current.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tip Box */}
                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-xs leading-[1.7] text-[var(--text-primary)]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  <div>
                    <strong className="font-semibold">เคล็ดลับ:</strong>{" "}
                    <span className="text-[var(--text-muted)]">{current.tip}</span>
                  </div>
                </div>

                {/* Warning Box */}
                {current.warning && (
                  <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-xs leading-[1.7] text-[var(--text-primary)]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                    <div>
                      <strong className="font-semibold">คำเตือน:</strong>{" "}
                      <span className="text-[var(--text-muted)]">{current.warning}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.75);
                    goPrev();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  ก่อนหน้า
                </button>
                <span className="font-mono-code text-[11px] text-[var(--text-muted)]">กด Esc เพื่อปิด</span>
                <button
                  type="button"
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.75);
                    goNext();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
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
