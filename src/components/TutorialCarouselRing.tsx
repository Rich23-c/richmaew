"use client";

import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TUTORIAL_STEPS } from "@/lib/perlerData";
import ThreeStepPreview from "./ThreeStepPreview";

export default function TutorialCarouselRing() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [carouselRotation, setCarouselRotation] = useState(0);
  const [motionBlurPx, setMotionBlurPx] = useState(0);
  const [skewDeg, setSkewDeg] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);

  const total = TUTORIAL_STEPS.length;
  const current = TUTORIAL_STEPS[activeIndex];
  const dragStartXRef = useRef<number | null>(null);
  const lastWheelTsRef = useRef(0);
  const blurTimerRef = useRef<number | null>(null);

  const triggerMotionLag = useCallback((direction: 1 | -1, intensity = 1) => {
    setMotionBlurPx(Math.min(3.5, 1.8 * intensity));
    setSkewDeg(direction * Math.min(8, 5 * intensity));
    if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    blurTimerRef.current = window.setTimeout(() => {
      setMotionBlurPx(0);
      setSkewDeg(0);
    }, 260);
  }, []);

  const stepToIndex = useCallback(
    (targetIdx: number) => {
      const normalizedTarget = ((targetIdx % total) + total) % total;
      let diff = normalizedTarget - activeIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      if (diff === 0) return;

      const dir: 1 | -1 = diff > 0 ? 1 : -1;
      triggerMotionLag(dir, Math.abs(diff));
      setActiveIndex(normalizedTarget);
      setCarouselRotation((prev) => prev - diff * (360 / total));
    },
    [activeIndex, total, triggerMotionLag]
  );

  const goPrev = useCallback(() => stepToIndex(activeIndex - 1), [activeIndex, stepToIndex]);
  const goNext = useCallback(() => stepToIndex(activeIndex + 1), [activeIndex, stepToIndex]);

  // Keyboard navigation + Esc for modal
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

  // Lock background page scroll only when Fullscreen Modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow || "auto";
    };
  }, [modalOpen]);

  const handleStageWheel = (e: React.WheelEvent) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX < 10 && absY < 10) return;
    const now = Date.now();
    if (now - lastWheelTsRef.current < 260) return;
    lastWheelTsRef.current = now;

    const delta = absX > absY ? e.deltaX : e.deltaY;
    if (delta > 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(dx) >= 38) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const openModal = () => {
    setModalZoom(1);
    setModalOpen(true);
  };

  return (
    <section
      id="tutorial"
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12"
      aria-label="เมนูวงกลมขั้นตอนการทำเม็ดบีดรีดร้อน"
    >
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-slate-900 shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-pink-500" />
          6 ขั้นตอน Carousel Ring • ปัดซ้าย-ขวา, หมุนลูกกลิ้งเมาส์ หรือกดลูกศรคีย์บอร์ดได้
        </span>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          ขั้นตอนทำเม็ดบีดรีดร้อน 3 มิติ
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-700">
          คลิกปุ่มวงกลมรอบวงแหวน 1–6 เพื่อสลับขั้นตอนทีละสเต็ป หรือกดพื้นที่ 3D ตรงกลางเพื่อเปิดมุมมองเต็มหน้าจอ
        </p>
      </div>

      {/* Circular Ring + Step-by-Step 3D Perspective Carousel */}
      <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-center lg:gap-12">
        <div
          onWheel={handleStageWheel}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          data-carousel-step={current.step}
          className="carousel-scene relative flex h-[360px] w-[360px] shrink-0 select-none items-center justify-center sm:h-[470px] sm:w-[470px]"
        >
          {/* Decorative Candy Track Rings */}
          <div className="pointer-events-none absolute inset-6 rounded-full border-2 border-dashed border-cyan-300/80 sm:inset-9" />
          <div className="pointer-events-none absolute inset-12 rounded-full border border-pink-200/90 bg-white/40 backdrop-blur-xs sm:inset-16" />

          {/* 3D Carousel Rotating Ring Container (Step-by-step Snap, no free spin) */}
          <div
            style={{
              transform: `rotateZ(${carouselRotation}deg) rotateY(${skewDeg * 1.4}deg)`,
              filter: motionBlurPx > 0 ? `blur(${motionBlurPx}px)` : "none",
            }}
            className="carousel-stage-3d pointer-events-none absolute inset-0 z-20"
          >
            {TUTORIAL_STEPS.map((item, idx) => {
              const angleDeg = -90 + (360 / total) * idx;
              const angleRad = (angleDeg * Math.PI) / 180;
              const radiusPct = 42.5;
              const leftPct = 50 + radiusPct * Math.cos(angleRad);
              const topPct = 50 + radiusPct * Math.sin(angleRad);
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isActive) openModal();
                    else stepToIndex(idx);
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) rotateZ(${-carouselRotation}deg)`,
                  }}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`ขั้นตอนที่ ${item.step}: ${item.title}`}
                  className="pointer-events-auto group absolute flex cursor-pointer flex-col items-center gap-1 transition-transform duration-500 focus:outline-none"
                >
                  <span
                    style={{
                      backgroundColor: isActive ? item.accentHex : "#FFFFFF",
                      borderColor: isActive ? "#0F172A" : "#CBD5E1",
                    }}
                    className={`flex items-center justify-center rounded-full border-2 font-heading font-bold tabular-nums transition-all duration-300 ${
                      isActive
                        ? "h-14 w-14 scale-115 text-base text-slate-950 shadow-lg sm:h-16 sm:w-16 sm:text-lg"
                        : "h-11 w-11 text-sm text-slate-800 shadow-xs hover:scale-105 sm:h-12 sm:w-12"
                    }`}
                  >
                    {item.step}
                  </span>
                  <span
                    className={`hidden whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition sm:block ${
                      isActive
                        ? "bg-slate-900 text-white shadow-sm"
                        : "border border-slate-200 bg-white/95 text-slate-800 group-hover:border-slate-400"
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center Interactive 3D Stage Card (Click to open Fullscreen Modal) */}
          <div
            role="button"
            tabIndex={0}
            onClick={openModal}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal();
              }
            }}
            style={{
              transform: `skewX(${skewDeg * 0.45}deg)`,
              filter: motionBlurPx > 0 ? `blur(${motionBlurPx * 0.6}px)` : "none",
            }}
            aria-label={`เปิดดูขั้นตอนที่ ${current.step} แบบ 3D เต็มหน้าจอ`}
            className="candy-shadow relative z-10 flex h-[212px] w-[212px] cursor-pointer flex-col items-center justify-between rounded-full border-2 border-white bg-white/95 p-4 text-center transition-all duration-300 hover:scale-[1.02] sm:h-[282px] sm:w-[282px] sm:p-5"
          >
            <span
              style={{ backgroundColor: current.accentHex }}
              className="rounded-full px-3 py-0.5 font-mono-code text-[11px] font-bold text-slate-950 tabular-nums"
            >
              STEP 0{current.step} / 0{total}
            </span>

            <ThreeStepPreview
              visualType={current.visualType}
              accentHex={current.accentHex}
              className="h-24 w-32 sm:h-32 sm:w-44"
            />

            <div className="space-y-1">
              <h3 className="line-clamp-1 font-heading text-xs font-bold text-slate-900 sm:text-sm">
                {current.title}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-semibold text-white">
                <Maximize2 className="h-3 w-3" />
                ขยาย 3D เต็มจอ
              </span>
            </div>
          </div>
        </div>

        {/* Step Details Side Panel */}
        <div className="candy-shadow w-full max-w-xl rounded-3xl border border-white bg-white/95 p-6 backdrop-blur-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                style={{ backgroundColor: current.accentHex }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-900 font-heading text-base font-bold text-slate-950 tabular-nums"
              >
                {current.step}
              </span>
              <div>
                <p className="font-mono-code text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                  Step {current.step} of {total}
                </p>
                <h3 className="font-heading text-lg font-bold text-slate-900 sm:text-xl">
                  {current.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="ขั้นตอนก่อนหน้า"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-900 transition hover:bg-slate-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="ขั้นตอนถัดไป"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl bg-slate-900 text-white transition hover:bg-slate-800"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-800 sm:text-base">
            {current.description}
          </p>

          {/* Tools Chips */}
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Wrench className="h-3.5 w-3.5 text-cyan-600" />
              อุปกรณ์ที่ใช้ในขั้นตอนนี้:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {current.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {/* Tip */}
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs leading-relaxed text-emerald-950">
            <strong className="font-bold">เคล็ดลับ:</strong> {current.tip}
          </div>

          {/* Warning if present */}
          {current.warning && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <strong className="font-bold">คำเตือนสำคัญ:</strong> {current.warning}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {TUTORIAL_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => stepToIndex(idx)}
                  aria-label={`ไปยังขั้นตอนที่ ${s.step}`}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    idx === activeIndex ? "w-7 bg-slate-900" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={openModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              ดูโมเดล 3D แบบเต็มหน้าจอ
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Interactive 3D Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`รายละเอียด 3D: ${current.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/40 bg-white shadow-2xl lg:flex-row">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="ปิดหน้าต่างเต็มจอ"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-md transition hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left: Large Zoomable 3D Viewer */}
            <div className="relative flex min-h-[290px] flex-1 flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-cyan-50 to-pink-50 p-6 lg:min-h-[520px]">
              <ThreeStepPreview
                visualType={current.visualType}
                accentHex={current.accentHex}
                zoomLevel={modalZoom}
                interactive
                className="h-[260px] w-full sm:h-[380px]"
              />

              <div className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-3 py-1.5 shadow-sm">
                <span className="text-[11px] font-semibold text-slate-700">
                  ลากเมาส์เพื่อหมุน 3D • ซูม:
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

            {/* Right: Detailed Guide + Prev/Next */}
            <div className="flex w-full flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:w-[440px]">
              <div>
                <span
                  style={{ backgroundColor: current.accentHex }}
                  className="inline-block rounded-full px-3 py-1 font-mono-code text-xs font-bold text-slate-950"
                >
                  ขั้นตอนที่ {current.step} จาก {total}
                </span>
                <h3 className="mt-3 font-heading text-2xl font-bold text-slate-900">
                  {current.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-800">{current.description}</p>

                <div className="mt-4">
                  <p className="text-xs font-bold text-slate-900">อุปกรณ์ที่ต้องใช้:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                    {current.tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
                  <strong>เคล็ดลับ:</strong> {current.tip}
                </div>

                {current.warning && (
                  <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-950">
                    <strong>คำเตือน:</strong> {current.warning}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                  ก่อนหน้า
                </button>
                <span className="font-mono-code text-xs text-slate-600">กด Esc เพื่อปิด</span>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  ถัดไป
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
