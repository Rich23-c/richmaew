"use client";

import type { CSSProperties } from "react";
import { FESTIVE_THEMES } from "@/lib/perlerData";
import type { FestiveThemeId } from "@/lib/types";

interface FestiveParallaxBgProps {
  themeId: FestiveThemeId;
}

interface ParticleConfig {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  opacity: number;
  variant: 0 | 1;
}

// Deterministic particle seed (zero SSR hydration mismatch, smooth staggered entry)
const PARTICLES: ParticleConfig[] = Array.from({ length: 24 }, (_, idx) => {
  const frac1 = ((idx * 37 + 13) % 96) + 2;
  const size = 14 + ((idx * 7) % 15);
  const duration = 10 + ((idx * 5) % 10);
  const delay = -((idx * 2.3) % 18);
  const sway = (idx % 2 === 0 ? 1 : -1) * (16 + ((idx * 9) % 24));
  const opacity = Number((0.42 + ((idx * 11) % 35) / 100).toFixed(2));
  return {
    id: idx,
    leftPct: frac1,
    sizePx: size,
    durationSec: duration,
    delaySec: Number(delay.toFixed(1)),
    swayPx: sway,
    opacity,
    variant: (idx % 2) as 0 | 1,
  };
});

function ParticleSvg({ themeId, variant }: { themeId: FestiveThemeId; variant: 0 | 1 }) {
  switch (themeId) {
    case "newyear":
      return variant === 0 ? (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="2" fill="#BAE6FD" />
        </svg>
      );

    case "cny":
      return variant === 0 ? (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <rect x="7" y="4" width="10" height="2.2" rx="1" fill="#F59E0B" />
          <ellipse cx="12" cy="12" rx="6.5" ry="6" fill="#EF4444" />
          <path d="M12 6V18M9 6.5C8 10 8 14 9 17.5M15 6.5C16 10 16 14 15 17.5" stroke="#FDE047" strokeWidth="1.1" fill="none" />
          <path d="M12 18V22" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 4C15 7 19 10 16 15C14 18 10 18 8 15C5 10 9 7 12 4Z"
            fill="#FB7185"
            stroke="#FDE047"
            strokeWidth="1"
          />
        </svg>
      );

    case "songkran":
      return variant === 0 ? (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 3C12 3 6 10.5 6 14.5C6 18 8.7 21 12 21C15.3 21 18 18 18 14.5C18 10.5 12 3 12 3Z"
            fill="#38BDF8"
            fillOpacity="0.85"
            stroke="#0284C7"
            strokeWidth="1.2"
          />
          <circle cx="10" cy="14" r="1.5" fill="#FFFFFF" fillOpacity="0.8" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="12"
              cy="7"
              rx="2.6"
              ry="4.2"
              fill="#FFFFFF"
              stroke="#38BDF8"
              strokeWidth="1"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
          <circle cx="12" cy="12" r="2.6" fill="#FDE047" />
        </svg>
      );

    case "loykrathong":
      return variant === 0 ? (
        <svg viewBox="0 0 24 28" className="h-full w-full" aria-hidden="true">
          <path
            d="M6 10C6 5 18 5 18 10L16 21H8L6 10Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
          <ellipse cx="12" cy="21" rx="4" ry="1.6" fill="#F97316" />
          <circle cx="12" cy="15" r="2.6" fill="#FFFBEB" fillOpacity="0.9" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z"
            fill="#FBBF24"
          />
        </svg>
      );

    case "valentine":
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <path
            d="M12 20C12 20 4 14.8 4 9.2C4 6.4 6.2 4.5 8.7 4.5C10.3 4.5 11.4 5.3 12 6.5C12.6 5.3 13.7 4.5 15.3 4.5C17.8 4.5 20 6.4 20 9.2C20 14.8 12 20 12 20Z"
            fill={variant === 0 ? "#F472B6" : "#FDA4AF"}
          />
        </svg>
      );

    case "halloween":
      return variant === 0 ? (
        <svg viewBox="0 0 28 18" className="h-full w-full" aria-hidden="true">
          <path
            d="M2 10C6 4 10 6 14 10C18 6 22 4 26 10C22 11 18 13 14 15C10 13 6 11 2 10Z"
            fill="#475569"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="#FB923C" fillOpacity="0.85" />
          <circle cx="12" cy="12" r="2" fill="#FEF08A" />
        </svg>
      );
  }
}

function BottomSeasonalDecor({ themeId }: { themeId: FestiveThemeId }) {
  switch (themeId) {
    case "newyear":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          {/* Left: Minimal Christmas Trees + Gifts */}
          <svg viewBox="0 0 220 120" className="h-24 w-44 sm:h-32 sm:w-60" aria-hidden="true">
            {/* Pine Tree 1 */}
            <rect x="44" y="96" width="12" height="22" rx="2" fill="#92400E" />
            <polygon points="50,18 18,64 82,64" fill="#34D399" />
            <polygon points="50,42 12,98 88,98" fill="#10B981" />
            <circle cx="50" cy="16" r="6" fill="#FACC15" />
            <circle cx="38" cy="64" r="3.5" fill="#F43F5E" />
            <circle cx="62" cy="78" r="3.5" fill="#FDE047" />
            {/* Pine Tree 2 (Smaller) */}
            <rect x="114" y="102" width="10" height="16" rx="2" fill="#92400E" />
            <polygon points="119,46 94,102 144,102" fill="#6EE7B7" />
            <circle cx="119" cy="44" r="4.5" fill="#FACC15" />
            {/* Gift Box */}
            <rect x="154" y="88" width="32" height="30" rx="4" fill="#FB7185" />
            <rect x="167" y="88" width="6" height="30" fill="#FDE047" />
            <rect x="154" y="99" width="32" height="6" fill="#FDE047" />
          </svg>

          {/* Right: Gift Boxes + Snowman/Tree */}
          <svg viewBox="0 0 220 120" className="h-24 w-44 sm:h-32 sm:w-60" aria-hidden="true">
            <rect x="34" y="92" width="28" height="26" rx="4" fill="#38BDF8" />
            <rect x="45" y="92" width="6" height="26" fill="#FFFFFF" />
            <rect x="74" y="82" width="36" height="36" rx="5" fill="#F472B6" />
            <rect x="89" y="82" width="6" height="36" fill="#FDE047" />
            <rect x="74" y="96" width="36" height="6" fill="#FDE047" />
            <rect x="156" y="96" width="12" height="22" rx="2" fill="#92400E" />
            <polygon points="162,24 128,98 196,98" fill="#10B981" />
            <circle cx="162" cy="22" r="5.5" fill="#FACC15" />
          </svg>
        </div>
      );

    case "cny":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 210 110" className="h-24 w-44 sm:h-28 sm:w-56" aria-hidden="true">
            <ellipse cx="52" cy="64" rx="26" ry="22" fill="#EF4444" />
            <rect x="40" y="38" width="24" height="6" rx="2" fill="#F59E0B" />
            <rect x="42" y="84" width="20" height="5" rx="2" fill="#F59E0B" />
            <line x1="52" y1="89" x2="52" y2="106" stroke="#F59E0B" strokeWidth="3" />
            <path d="M108 92 C114 78 148 78 154 92 L162 104 H100 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
          </svg>
          <svg viewBox="0 0 210 110" className="h-24 w-44 sm:h-28 sm:w-56" aria-hidden="true">
            <path d="M44 92 C50 78 84 78 90 92 L98 104 H36 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
            <ellipse cx="152" cy="64" rx="26" ry="22" fill="#EF4444" />
            <rect x="140" y="38" width="24" height="6" rx="2" fill="#F59E0B" />
            <rect x="142" y="84" width="20" height="5" rx="2" fill="#F59E0B" />
            <line x1="152" y1="89" x2="152" y2="106" stroke="#F59E0B" strokeWidth="3" />
          </svg>
        </div>
      );

    case "songkran":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 240 100" className="h-20 w-48 sm:h-28 sm:w-64" aria-hidden="true">
            <path d="M0 86 Q40 68 80 86 T160 86 T240 86 V100 H0 Z" fill="#7DD3FC" />
            <path d="M62 76 C62 56 118 56 118 76 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
            <circle cx="90" cy="48" r="7" fill="#38BDF8" />
            <circle cx="106" cy="40" r="5" fill="#7DD3FC" />
          </svg>
          <svg viewBox="0 0 240 100" className="h-20 w-48 sm:h-28 sm:w-64" aria-hidden="true">
            <path d="M0 86 Q40 68 80 86 T160 86 T240 86 V100 H0 Z" fill="#38BDF8" />
            <circle cx="156" cy="66" r="14" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="156" cy="66" r="5" fill="#FDE047" />
          </svg>
        </div>
      );

    case "loykrathong":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 240 105" className="h-22 w-48 sm:h-28 sm:w-64" aria-hidden="true">
            <path d="M0 90 Q45 78 90 90 T180 90 T240 90 V105 H0 Z" fill="#93C5FD" />
            {/* Lotus Krathong Left */}
            <g className="seasonal-bottom-bob">
              <ellipse cx="96" cy="84" rx="34" ry="10" fill="#10B981" />
              <path d="M70 80 L84 62 L96 76 L108 62 L122 80 Z" fill="#F472B6" />
              <rect x="94" y="54" width="4" height="22" fill="#FEF08A" />
              <ellipse cx="96" cy="50" rx="4" ry="7" fill="#F59E0B" />
            </g>
          </svg>
          <svg viewBox="0 0 240 105" className="h-22 w-48 sm:h-28 sm:w-64" aria-hidden="true">
            <path d="M0 90 Q45 78 90 90 T180 90 T240 90 V105 H0 Z" fill="#93C5FD" />
            {/* Lotus Krathong Right */}
            <g className="seasonal-bottom-bob">
              <ellipse cx="144" cy="84" rx="32" ry="9" fill="#059669" />
              <path d="M120 80 L132 64 L144 76 L156 64 L168 80 Z" fill="#FB7185" />
              <rect x="142" y="56" width="4" height="20" fill="#FEF08A" />
              <ellipse cx="144" cy="52" rx="4" ry="6.5" fill="#F59E0B" />
            </g>
          </svg>
        </div>
      );

    case "valentine":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 180 100" className="h-20 w-40 sm:h-24 sm:w-48" aria-hidden="true">
            <path d="M55 88 C55 88 22 68 22 48 C22 36 32 28 42 28 C49 28 53 33 55 38 C57 33 61 28 68 28 C78 28 88 36 88 48 C88 68 55 88 55 88 Z" fill="#F472B6" />
            <rect x="108" y="64" width="38" height="32" rx="5" fill="#FDA4AF" />
            <rect x="124" y="64" width="6" height="32" fill="#FFFFFF" />
          </svg>
          <svg viewBox="0 0 180 100" className="h-20 w-40 sm:h-24 sm:w-48" aria-hidden="true">
            <path d="M125 88 C125 88 92 68 92 48 C92 36 102 28 112 28 C119 28 123 33 125 38 C127 33 131 28 138 28 C148 28 158 36 158 48 C158 68 125 88 125 88 Z" fill="#FB7185" />
          </svg>
        </div>
      );

    case "halloween":
      return (
        <div className="flex w-full items-end justify-between px-4 sm:px-10">
          <svg viewBox="0 0 180 100" className="h-20 w-40 sm:h-24 sm:w-48" aria-hidden="true">
            <rect x="52" y="42" width="8" height="14" rx="2" fill="#16A34A" />
            <ellipse cx="56" cy="74" rx="28" ry="22" fill="#F97316" />
            <polygon points="44,68 50,62 52,70" fill="#FEF08A" />
            <polygon points="68,68 62,62 60,70" fill="#FEF08A" />
          </svg>
          <svg viewBox="0 0 180 100" className="h-20 w-40 sm:h-24 sm:w-48" aria-hidden="true">
            <path d="M110 92 V56 C110 42 146 42 146 56 V92 L137 84 L128 92 L119 84 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="122" cy="60" r="3" fill="#0F172A" />
            <circle cx="134" cy="60" r="3" fill="#0F172A" />
          </svg>
        </div>
      );
  }
}

export default function FestiveParallaxBg({ themeId }: FestiveParallaxBgProps) {
  const theme = FESTIVE_THEMES[themeId];
  const isRisingTheme = themeId === "loykrathong";

  return (
    <div
      aria-hidden="true"
      data-seasonal-theme={themeId}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
      }}
      className={`overflow-hidden bg-gradient-to-br ${theme.gradientClass} transition-colors duration-700`}
    >
      {/* Soft Cool White-Blue Ambient Radial Glows */}
      <div
        className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(186,230,253,0.75) 0%, transparent 70%)" }}
      />
      <div
        className="absolute top-1/3 -right-24 h-[380px] w-[380px] rounded-full opacity-45 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(224,242,254,0.8) 0%, transparent 70%)" }}
      />

      {/* Gentle Falling or Rising GPU-Accelerated Seasonal Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {PARTICLES.map((p) => {
          const particleStyle = {
            left: `${p.leftPct}%`,
            width: `${p.sizePx}px`,
            height: `${p.sizePx}px`,
            animationDuration: `${p.durationSec}s`,
            animationDelay: `${p.delaySec}s`,
            "--sway-x": `${p.swayPx}px`,
            "--p-opacity": p.opacity,
          } as CSSProperties;

          return (
            <span
              key={`${themeId}-${p.id}`}
              style={particleStyle}
              className={`absolute top-0 block ${
                isRisingTheme ? "seasonal-particle-rise" : "seasonal-particle-fall"
              }`}
            >
              <ParticleSvg themeId={themeId} variant={p.variant} />
            </span>
          );
        })}
      </div>

      {/* Bottom-Edge Minimal Seasonal SVG Decor (opacity 0.45 - 0.55) */}
      <div className="absolute inset-x-0 bottom-0 opacity-50">
        <BottomSeasonalDecor themeId={themeId} />
      </div>
    </div>
  );
}
