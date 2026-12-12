"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

interface TutorialStep {
  step: number;
  title: string;
  shortLabel: string;
  tip: string;
  description: string;
  visualType: "prep" | "place" | "paper" | "iron" | "flip" | "finish";
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    title: "เตรียมถาดและอุปกรณ์",
    shortLabel: "เตรียมอุปกรณ์",
    tip: "เลือกถาด Pegboard ผิวเรียบ แหนบคีบปลายแหลม และกระดาษไข",
    description:
      "วางถาดปุ่มหนาม (Pegboard) บนโต๊ะที่เรียบและทนความร้อน คัดแยกเม็ดบีดขนาดมาตรฐาน 5 มม. เตรียมไว้ในถาดแบ่งช่องเพื่อหยิบใช้งานได้สะดวก",
    visualType: "prep",
  },
  {
    step: 2,
    title: "วางเรียงเม็ดบีดตามแบบ",
    shortLabel: "วางเม็ดบีด",
    tip: "ใช้แหนบคีบวางทีละเม็ด ตรวจให้รูตรงกลางตั้งขึ้นสม่ำเสมอ",
    description:
      "สวมเม็ดบีดลงบนปุ่มหนามตามแพทเทิร์นที่ออกแบบไว้ หากไม่แน่ใจว่าวางครบหรือยัง สามารถถ่ายรูปถาดแล้วนำไปสแกนนับจำนวนได้ในส่วนเครื่องมือด้านล่าง",
    visualType: "place",
  },
  {
    step: 3,
    title: "ปูกระดาษไขคลุมถาด",
    shortLabel: "ปูกระดาษไข",
    tip: "คลุมให้ทั่วชิ้นงาน ห้ามให้หน้าเตารีดสัมผัสเม็ดบีดโดยตรง",
    description:
      "วางแผ่นกระดาษไขรองรีดให้คลุมพื้นที่เม็ดบีดทั้งหมดอย่างแผ่วเบา ระวังอย่าให้แผ่นกระดาษขยับจนเม็ดบีดล้มออกจากหมุด",
    visualType: "paper",
  },
  {
    step: 4,
    title: "รีดวนเป็นวงกลมสม่ำเสมอ",
    shortLabel: "รีดไฟกลาง",
    tip: "ความร้อนระดับกลาง (~140–160°C) ไม่เปิดไอน้ำ วน 10–15 วินาที",
    description:
      "ตั้งเตารีดแบบแห้ง (ปิดไอน้ำ) วางทาบเบาๆ แล้วเคลื่อนวนเป็นวงกลมช้าๆ จนสังเกตเห็นขอบเม็ดบีดหลอมติดกันผ่านกระดาษไข โดยยังคงรูปทรงวงกลมสวยงาม",
    visualType: "iron",
  },
  {
    step: 5,
    title: "พลิกด้านและทับด้วยของหนัก",
    shortLabel: "พลิก & กดทับ",
    tip: "รอให้อุ่นลงเล็กน้อยแล้วค่อยลอกถาด พลิกมารีดอีกด้านและวางหนังสือทับ",
    description:
      "เมื่อด้านแรกติดกันดีและเย็นตัวลงพอจับได้ ให้ค่อยๆ ยกชิ้นงานออกจากถาด ปูกระดาษไขรีดด้านหลังอีกเล็กน้อย จากนั้นวางหนังสือผิวเรียบทับไว้ 3–5 นาทีกันชิ้นงานโค้งงอ",
    visualType: "flip",
  },
  {
    step: 6,
    title: "ลอกกระดาษไขและตรวจงาน",
    shortLabel: "เสร็จสมบูรณ์",
    tip: "ลอกกระดาษออกเมื่อเย็นสนิท แล้วโพสต์อวดแพทเทิร์นในแกลเลอรีได้เลย",
    description:
      "รอจนเม็ดบีดเย็นสนิทแล้วจึงลอกกระดาษไขออกอย่างเบามือ ชิ้นงานจะเรียบเนียน แข็งแรง พร้อมใช้เป็นที่รองแก้ว พวงกุญแจ หรือตกแต่งโต๊ะทำงานสไตล์มินิมอล",
    visualType: "finish",
  },
];

function StepIllustration({ type }: { type: TutorialStep["visualType"] }) {
  switch (type) {
    case "prep":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          <rect x="14" y="12" width="52" height="48" rx="10" fill="#fafafa" stroke="#0a0a0a" strokeWidth="2" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle key={`${r}-${c}`} cx={27 + c * 13} cy={23 + r * 13} r="2.2" fill="#0a0a0a" />
            ))
          )}
          <circle cx="88" cy="24" r="9" fill="#0a0a0a" />
          <circle cx="88" cy="24" r="3" fill="#ffffff" />
          <circle cx="88" cy="48" r="9" fill="#ffffff" stroke="#0a0a0a" strokeWidth="2" />
          <circle cx="88" cy="48" r="3" fill="#e5e5e5" />
        </svg>
      );
    case "place":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx={26 + i * 22} cy={38} r="9" fill={i % 2 === 0 ? "#0a0a0a" : "#ffffff"} stroke="#0a0a0a" strokeWidth="2" />
              <circle cx={26 + i * 22} cy={38} r="3" fill={i % 2 === 0 ? "#ffffff" : "#d4d4d4"} />
            </g>
          ))}
          <path d="M84 10 L92 26 M98 10 L94 26" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "paper":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          <circle cx="42" cy="42" r="8" fill="#a3a3a3" />
          <circle cx="60" cy="42" r="8" fill="#525252" />
          <circle cx="78" cy="42" r="8" fill="#a3a3a3" />
          <rect x="20" y="16" width="80" height="42" rx="8" fill="#ffffff" fillOpacity="0.82" stroke="#0a0a0a" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      );
    case "iron":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          <circle cx="60" cy="38" r="24" fill="none" stroke="#d4d4d4" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M40 46 H80 L72 28 H50 Z" fill="#0a0a0a" />
          <path d="M48 28 C48 20 68 20 68 28" fill="none" stroke="#0a0a0a" strokeWidth="2.5" />
          <path d="M86 30 A14 14 0 0 1 86 48" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "flip":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          <rect x="24" y="22" width="72" height="16" rx="4" fill="#0a0a0a" />
          <rect x="28" y="42" width="64" height="10" rx="5" fill="#ffffff" stroke="#0a0a0a" strokeWidth="2" />
          <path d="M60 8 V18 M55 13 L60 18 L65 13" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "finish":
      return (
        <svg viewBox="0 0 120 72" className="h-16 w-28" aria-hidden="true">
          <circle cx="60" cy="36" r="22" fill="#ffffff" stroke="#0a0a0a" strokeWidth="2" />
          <circle cx="52" cy="30" r="5" fill="#0a0a0a" />
          <circle cx="68" cy="30" r="5" fill="#0a0a0a" />
          <circle cx="60" cy="43" r="5" fill="#0a0a0a" />
          <circle cx="52" cy="30" r="1.6" fill="#ffffff" />
          <circle cx="68" cy="30" r="1.6" fill="#ffffff" />
          <circle cx="60" cy="43" r="1.6" fill="#ffffff" />
        </svg>
      );
  }
}

export default function CircularTutorial() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isIntroSpinning, setIsIntroSpinning] = useState(true);
  const current = TUTORIAL_STEPS[activeIndex];
  const total = TUTORIAL_STEPS.length;

  useEffect(() => {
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

    // 1. Lock scroll immediately while Circular Step Index auto-rotates 360° on load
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

    // 2. Step highlight subtly during the 360° loop and land back at Step 1, then unlock scroll
    const finishTimer = window.setTimeout(() => {
      setIsIntroSpinning(false);
      unlockScroll();
    }, 2250);

    return () => {
      window.clearTimeout(finishTimer);
      unlockScroll();
    };
  }, []);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section
      id="tutorial"
      className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10"
      aria-label="สารบัญขั้นตอนการทำเม็ดบีดรีดร้อน"
    >
      <div className="mb-6 flex flex-col items-center text-center sm:mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1 text-xs font-medium tracking-wide text-neutral-700">
          <span
            className={`h-2 w-2 rounded-full bg-neutral-950 ${
              isIntroSpinning ? "animate-ping" : ""
            }`}
          />
          {isIntroSpinning
            ? "กำลังหมุนวงกลมสารบัญเปิดตัวครบ 1 รอบ (360°)..."
            : "สารบัญขั้นตอนแบบวงกลม • กดเลือกแต่ละจุดเพื่อดูวิธีทำ"}
        </span>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          วิธีทำเม็ดบีดรีดร้อน (Iron-on Perler Beads)
        </h2>
        <p className="mt-1.5 max-w-xl text-sm text-neutral-600">
          คลิกจุดวงกลมรอบวงแหวนตั้งแต่ขั้นตอนที่ 1 ถึง {total} เพื่อดูลำดับการวางและเทคนิคการรีดให้เม็ดบีดหลอมเรียบเนียน
        </p>
      </div>

      {/* Centered Large Circular Menu */}
      <div className="flex flex-col items-center justify-center">
        <div className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[460px] sm:w-[460px]">
          {/* Outer Circular Bead Track Ring */}
          <div className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-neutral-300 sm:inset-10" />
          <div className="pointer-events-none absolute inset-12 rounded-full border border-neutral-200 sm:inset-16" />

          {/* Rotating Orbital Ring Container (Spins 360° automatically on load, then rests cleanly) */}
          <div
            data-circular-intro={isIntroSpinning ? "spinning" : "idle"}
            className={`absolute inset-0 z-20 ${isIntroSpinning ? "animate-circular-spin" : ""}`}
          >
            {/* Orbital Step Bead Nodes (No "B" in center) */}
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
                  onClick={() => setActiveIndex(idx)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`ขั้นตอนที่ ${item.step}: ${item.title}`}
                  className="group absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center focus:outline-none"
                >
                  <span
                    className={`flex flex-col items-center gap-1 ${
                      isIntroSpinning ? "animate-circular-counter" : ""
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 font-heading text-sm font-bold tabular-nums transition-all sm:h-14 sm:w-14 sm:text-base ${
                        isActive
                          ? "scale-110 border-neutral-950 bg-neutral-950 text-white shadow-[0_10px_28px_-8px_rgba(10,10,10,0.45)]"
                          : "border-neutral-900 bg-white text-neutral-900 hover:scale-105 hover:bg-neutral-100"
                      }`}
                    >
                      <span className="flex flex-col items-center leading-none">
                        <span>{item.step}</span>
                        <span
                          className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                            isActive ? "bg-white" : "bg-neutral-300 group-hover:bg-neutral-900"
                          }`}
                        />
                      </span>
                    </span>
                    <span
                      className={`hidden whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium transition sm:block ${
                        isActive
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-200 bg-white/95 text-neutral-600 group-hover:border-neutral-400 group-hover:text-neutral-950"
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center Detail Circle (Clean Step Content, Zero Letter B) */}
          <div className="relative z-10 flex h-[205px] w-[205px] flex-col items-center justify-center rounded-full border border-neutral-200 bg-white p-4 text-center shadow-[0_20px_50px_-24px_rgba(0,0,0,0.18)] sm:h-[275px] sm:w-[275px] sm:p-7">
            <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 font-mono-code text-[11px] font-semibold tracking-wider text-neutral-800 tabular-nums">
              STEP 0{current.step} / 0{total}
            </span>

            <div className="my-2 hidden sm:block">
              <StepIllustration type={current.visualType} />
            </div>

            <h3 className="mt-1 font-heading text-sm font-bold text-neutral-950 sm:text-lg">
              {current.title}
            </h3>

            <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-neutral-600 sm:text-xs">
              {current.tip}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="ขั้นตอนก่อนหน้า"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 transition hover:bg-neutral-950 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="ขั้นตอนถัดไป"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-950 bg-neutral-950 text-white transition hover:bg-neutral-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Full Step Detail Card Beneath the Ring */}
        <div className="mt-8 w-full max-w-2xl rounded-3xl border border-neutral-200 bg-neutral-50/70 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950 font-heading text-sm font-bold text-white tabular-nums">
                {current.step}
              </span>
              <h4 className="font-heading text-lg font-bold text-neutral-950">{current.title}</h4>
            </div>
            <div className="flex items-center gap-1.5">
              {TUTORIAL_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`ไปยังขั้นตอนที่ ${s.step}`}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    idx === activeIndex ? "w-6 bg-neutral-950" : "w-2.5 bg-neutral-300 hover:bg-neutral-500"
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-neutral-700">{current.description}</p>
        </div>
      </div>
    </section>
  );
}
