"use client";

import { Minus, Pause, Play, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { audioAsmr } from "@/lib/audioAsmr";
import type { EditorialThemeId } from "@/lib/themeManager";

export type BeadSizePreset = "midi" | "mini";

interface IroningTimerModalProps {
  open: boolean;
  onClose: () => void;
  preset: BeadSizePreset;
  onSelectPreset: (preset: BeadSizePreset) => void;
  durationSec: number;
  onAdjustDuration: (delta: number) => void;
  remainingMs: number;
  isRunning: boolean;
  completed: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  themeId: EditorialThemeId;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * 3x3 Melting Perler Beads SVG Visual Centerpiece
 * - 0%–30%: Crisp separated circular beads with wide center holes
 * - 30%–70%: Beads soften & expand until rims touch; center holes gradually narrow
 * - 70%–100%: Seamless melted plate fusion; holes nearly close + glossy surface sheen
 */
function MeltingBeadsGridSvg({
  progress,
  themeId,
}: {
  progress: number;
  themeId: EditorialThemeId;
}) {
  const p = clamp01(progress);
  const p1 = clamp01(p / 0.3);
  const p2 = clamp01((p - 0.3) / 0.4);
  const p3 = clamp01((p - 0.7) / 0.3);

  // Exact 26px pitch -> max half-width 13.05px (0.05px AA seam only, 100% symmetric 3x3 cells)
  const cellHalf = 11 + p1 * 0.4 + p2 * 1.15 + p3 * 0.5; // 11.0 -> 13.05
  const cornerRadius = Math.max(0, 11 - p2 * 5.8 - p3 * 5.2); // Circle (11) -> Flush fused square (0) inside rounded clipPath
  const holeRadius = 4.6 - p1 * 0.4 - p2 * 2.4 - p3 * 1.38; // 4.6 -> 0.42 (nearly closed)

  const centers = [24, 50, 76];

  // Minimalist Editorial bead tones per active theme
  const getCellFill = (row: number, col: number): string => {
    const isCenter = row === 1 && col === 1;
    const isCorner = (row === 0 || row === 2) && (col === 0 || col === 2);

    if (themeId === "christmas") {
      if (isCenter) return "#C92A2A";
      if (isCorner) return "#1B5E3C";
      return "#E5E7EB";
    }
    if (themeId === "newyear") {
      if (isCenter) return "#D4AF37";
      if (isCorner) return "#E5E5E5";
      return "#52525B";
    }
    if (themeId === "minimal-dark") {
      if (isCenter) return "#F5F5F5";
      if (isCorner) return "#71717A";
      return "#A1A1AA";
    }
    // minimal-light
    if (isCenter) return "#111111";
    if (isCorner) return "#52525B";
    return "#D4D4D8";
  };

  const holeBg =
    themeId === "minimal-dark" || themeId === "newyear" ? "#121214" : "#F7F7F7";
  const beadStroke =
    themeId === "minimal-dark" || themeId === "newyear"
      ? "rgba(255,255,255,0.22)"
      : "rgba(17,17,17,0.18)";

  return (
    <svg viewBox="0 0 100 100" className="h-[104px] w-[104px]" aria-hidden="true">
      <defs>
        <linearGradient id="ironMeltGloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id="ironMeltPlateClip">
          <rect x="11" y="11" width="78" height="78" rx="9" />
        </clipPath>
      </defs>

      {/* Subtle fused backing sheet appearing during Phase 3 (70%–100%) */}
      {p3 > 0.01 && (
        <rect
          x="11"
          y="11"
          width="78"
          height="78"
          rx="9"
          fill={themeId === "minimal-dark" || themeId === "newyear" ? "#27272A" : "#E4E4E7"}
          opacity={p3 * 0.92}
        />
      )}

      {/* 3x3 Perler Beads morphing smoothly from distinct rings into a fused smooth plate */}
      <g clipPath="url(#ironMeltPlateClip)">
        {centers.map((cy, row) =>
          centers.map((cx, col) => {
            const fill = getCellFill(row, col);
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={cx - cellHalf}
                  y={cy - cellHalf}
                  width={cellHalf * 2}
                  height={cellHalf * 2}
                  rx={cornerRadius}
                  fill={fill}
                  stroke={beadStroke}
                  strokeOpacity={Math.max(0, 1 - p3 * 1.1)}
                  strokeWidth={Math.max(0.25, 1.15 - p3 * 0.9)}
                />
                {/* Center bore shrinking smoothly until nearly sealed */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={Math.max(0.4, holeRadius)}
                  fill={holeBg}
                  opacity={Math.max(0.28, 1 - p3 * 0.65)}
                />
              </g>
            );
          })
        )}

        {/* Delicate glossy reflection across the freshly fused plastic surface (Phase 3) */}
        {p3 > 0.05 && (
          <rect
            x={-40 + p3 * 95}
            y="8"
            width="42"
            height="84"
            fill="url(#ironMeltGloss)"
            opacity={p3 * 0.85}
          />
        )}
      </g>

      {/* Crisp unified plate outer perimeter highlight at full melt */}
      {p3 > 0.2 && (
        <rect
          x="11"
          y="11"
          width="78"
          height="78"
          rx="9"
          fill="none"
          stroke={themeId === "newyear" ? "#D4AF37" : themeId === "christmas" ? "#C92A2A" : beadStroke}
          strokeOpacity={p3 * 0.55}
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

export default function IroningTimerModal({
  open,
  onClose,
  preset,
  onSelectPreset,
  durationSec,
  onAdjustDuration,
  remainingMs,
  isRunning,
  completed,
  onToggleRun,
  onReset,
  themeId,
}: IroningTimerModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const totalMs = Math.max(1000, durationSec * 1000);
  const clampedRemaining = Math.max(0, Math.min(totalMs, remainingMs));
  const progress = clamp01(1 - clampedRemaining / totalMs);
  const displaySeconds = Math.ceil(clampedRemaining / 1000);

  // SVG Ring geometry (r = 98 -> circumference = 615.752)
  const radius = 98;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * progress;

  const phaseLabel =
    completed
      ? "ละลายเชื่อมสนิท"
      : progress < 0.3
        ? "อุ่นเม็ดบีด"
        : progress < 0.7
          ? "กำลังหลอมขอบ"
          : "ใกล้เชื่อมเป็นแผ่น";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="จับเวลารีดเม็ดบีด (Ironing Timer)"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioAsmr.playPlasticClick(0.6);
          onClose();
        }
      }}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md transition-opacity"
    >
      <div
        className={`editorial-modal relative w-full max-w-[390px] overflow-hidden rounded-2xl p-6 shadow-2xl ${
          completed ? "timer-complete-nudge" : ""
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono-code text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
              IRONING TIMER
            </p>
            <h3 className="mt-0.5 font-heading text-lg font-bold tracking-tight text-[var(--text-primary)]">
              จับเวลารีดเม็ดบีด
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.6);
              onClose();
            }}
            aria-label="ปิดหน้าต่างจับเวลารีด"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* iOS-Style Segmented Control for Bead Size Presets */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.8);
              onSelectPreset("midi");
            }}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              preset === "midi"
                ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Midi (5mm) · 15s
          </button>
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.8);
              onSelectPreset("mini");
            }}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              preset === "mini"
                ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Mini (2.6mm) · 10s
          </button>
        </div>

        {/* Progress Ring + 3x3 Melting Beads Centerpiece */}
        <div className="relative mx-auto my-5 flex h-[228px] w-[228px] items-center justify-center">
          <svg
            viewBox="0 0 220 220"
            className="absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            {/* Subtle 1px background track */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="2.2"
            />
            {/* Smooth continuous countdown progress ring */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {/* Center Stack: 3x3 Melting Beads + Tabular Countdown */}
          <div className="relative flex flex-col items-center justify-center text-center">
            <MeltingBeadsGridSvg progress={progress} themeId={themeId} />
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-code text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                {String(displaySeconds).padStart(2, "0")}
              </span>
              <span className="font-mono-code text-xs font-medium text-[var(--text-muted)]">
                sec
              </span>
            </div>
            <span className="text-[10.5px] font-medium text-[var(--text-muted)]">
              {phaseLabel}
            </span>
          </div>
        </div>

        {/* Fine Duration Stepper (- 1s / + 1s, range 3–60s) */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={isRunning || durationSec <= 3}
            onClick={() => {
              audioAsmr.playPlasticClick(0.7);
              onAdjustDuration(-1);
            }}
            aria-label="ลดเวลา 1 วินาที"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[92px] text-center font-mono-code text-xs font-medium text-[var(--text-muted)] tabular-nums">
            ตั้งเวลา {durationSec} วินาที
          </span>
          <button
            type="button"
            disabled={isRunning || durationSec >= 60}
            onClick={() => {
              audioAsmr.playPlasticClick(0.7);
              onAdjustDuration(1);
            }}
            aria-label="เพิ่มเวลา 1 วินาที"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Completion Message */}
        {completed && (
          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2 text-center text-xs font-semibold text-[var(--text-primary)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            <span>ครบเวลาแล้ว พักให้เย็นก่อนแกะลาย</span>
          </div>
        )}

        {/* Primary Controls: Start/Pause + Reset */}
        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.95);
              onToggleRun();
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 active:scale-[0.99]"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" />
                <span>พักชั่วคราว</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>{completed ? "เริ่มรีดใหม่" : "เริ่มจับเวลา"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.75);
              onReset();
            }}
            aria-label="รีเซ็ตเวลา"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
