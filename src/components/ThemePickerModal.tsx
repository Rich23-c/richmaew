"use client";

import { Calendar, Check, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { audioAsmr } from "@/lib/audioAsmr";
import {
  BASE_THEMES,
  FESTIVALS,
  type FestivalThemeConfig,
  type ThemeSelection,
} from "@/lib/themeManager";

type PickerTab = "auto" | "base" | "thai" | "global" | "chinese";

interface ThemePickerModalProps {
  open: boolean;
  onClose: () => void;
  selection: ThemeSelection;
  activeTheme: FestivalThemeConfig;
  autoDetectedFestival: FestivalThemeConfig | null;
  onSelectTheme: (next: ThemeSelection) => void;
}

const THAI_FESTIVALS = FESTIVALS.filter((f) => f.category === "thai");
const GLOBAL_FESTIVALS = FESTIVALS.filter((f) => f.category === "global");
const CHINESE_FESTIVALS = FESTIVALS.filter((f) => f.category === "chinese");

const TAB_CONFIG: Array<{ id: PickerTab; label: string }> = [
  { id: "auto", label: "✨ แนะนำ / Auto" },
  { id: "base", label: "พื้นฐาน (2)" },
  { id: "thai", label: `ไทย (${THAI_FESTIVALS.length})` },
  { id: "global", label: `สากล (${GLOBAL_FESTIVALS.length})` },
  { id: "chinese", label: `จีน (${CHINESE_FESTIVALS.length})` },
];

export default function ThemePickerModal({
  open,
  onClose,
  selection,
  activeTheme,
  autoDetectedFestival,
  onSelectTheme,
}: ThemePickerModalProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<PickerTab>("auto");
  const [query, setQuery] = useState("");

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

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return [...BASE_THEMES, ...FESTIVALS].filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.dateLabel.toLowerCase().includes(q) ||
          t.items.some((it) => it.toLowerCase().includes(q))
      );
    }
    switch (activeTab) {
      case "base":
        return BASE_THEMES;
      case "thai":
        return THAI_FESTIVALS;
      case "global":
        return GLOBAL_FESTIVALS;
      case "chinese":
        return CHINESE_FESTIVALS;
      case "auto":
      default: {
        // Spotlight highlights: today's detected festival (if any) + seasonal crowd favorites
        const spotlightIds = [
          "th-songkran",
          "th-loy-krathong",
          "gl-christmas",
          "gl-halloween",
          "gl-valentine",
          "gl-new-year",
          "cn-lunar-new-year",
          "cn-mid-autumn",
        ];
        const picks = FESTIVALS.filter((f) => spotlightIds.includes(f.id));
        if (autoDetectedFestival && !picks.some((p) => p.id === autoDetectedFestival.id)) {
          return [autoDetectedFestival, ...picks];
        }
        return picks;
      }
    }
  }, [activeTab, query, autoDetectedFestival]);

  if (!mounted || !open) return null;

  const autoTarget = autoDetectedFestival ?? BASE_THEMES[0];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เลือกธีมเทศกาลทั้ง 40 เทศกาล"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioAsmr.playPlasticClick(0.6);
          onClose();
        }
      }}
      className="fixed inset-0 z-[105] flex items-end justify-center bg-black/50 p-0 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div className="editorial-modal relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 pt-5 pb-4 sm:px-6">
          <div>
            <p className="font-mono-code text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
              YEAR-ROUND FESTIVAL THEMES · 40 FESTIVALS
            </p>
            <h3 className="mt-0.5 font-heading text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
              เลือกธีมเทศกาล & บรรยากาศเม็ดบีด
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              audioAsmr.playPlasticClick(0.6);
              onClose();
            }}
            aria-label="ปิดหน้าต่างเลือกธีม"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs + Search Bar */}
        <div className="space-y-3 border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="หมวดหมู่ธีมเทศกาล">
            {TAB_CONFIG.map((tab) => {
              const isTabActive = !query.trim() && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => {
                    audioAsmr.playPlasticClick(0.75);
                    setQuery("");
                    setActiveTab(tab.id);
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    isTabActive
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อเทศกาล ช่วงเดือน หรือของตกแต่ง (เช่น สงกรานต์, ฮาโลวีน, ตรุษจีน, ดอกบัว)..."
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2 pr-4 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {/* Auto-Detection Hero Card (shown in "แนะนำ / Auto" tab when not searching) */}
          {activeTab === "auto" && !query.trim() && (
            <div className="mb-5">
              <button
                type="button"
                data-theme-option="auto"
                onClick={() => {
                  audioAsmr.playPlasticClick(0.9);
                  onSelectTheme("auto");
                }}
                className={`flex w-full cursor-pointer flex-col gap-3 rounded-2xl border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                  selection === "auto"
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] text-xl">
                    {autoTarget.emoji}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-contrast)]">
                        <Sparkles className="h-3 w-3" />
                        AUTO ตามวันที่ปัจจุบัน
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--text-muted)]">
                        <Calendar className="h-3 w-3" />
                        {autoDetectedFestival ? autoDetectedFestival.dateLabel : "วันทั่วไป → Pastel Craft"}
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-[var(--text-primary)]">
                      {autoDetectedFestival
                        ? `วันนี้ตรงกับเทศกาล: ${autoDetectedFestival.name}`
                        : "วันนี้ไม่ตรงวันเทศกาล — ใช้ธีม Pastel Craft อัตโนมัติ"}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                      ระบบจะสลับธีมอัตโนมัติตามปฏิทินไทย สากล และจีนตลอดทั้งปี
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <div className="flex -space-x-1">
                    {autoTarget.beads.slice(0, 4).map((hex, i) => (
                      <span
                        key={i}
                        style={{ backgroundColor: hex }}
                        className="h-3.5 w-3.5 rounded-full border border-[var(--border-strong)]"
                      />
                    ))}
                  </div>
                  {selection === "auto" && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>

              <p className="mt-5 mb-2.5 font-mono-code text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)]">
                เทศกาลยอดนิยมแนะนำ
              </p>
            </div>
          )}

          {/* Theme Cards Grid */}
          {filteredList.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-10 text-center text-xs text-[var(--text-muted)]">
              ไม่พบเทศกาลที่ตรงกับ &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredList.map((item) => {
                const isSelected = selection === item.id;
                const isCurrentlyActive = activeTheme.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-theme-option={item.id}
                    onClick={() => {
                      audioAsmr.playPlasticClick(0.85);
                      onSelectTheme(item.id);
                    }}
                    className={`group flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] shadow-sm"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          style={{ backgroundColor: item.bg, borderColor: item.accent }}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg shadow-2xs"
                        >
                          {item.emoji}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-bold text-[var(--text-primary)]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                            <span className="truncate">{item.dateLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex shrink-0 items-center gap-0.5">
                              {item.isDark ? (
                                <>
                                  <Moon className="h-2.5 w-2.5" />
                                  <span>มืด</span>
                                </>
                              ) : (
                                <>
                                  <Sun className="h-2.5 w-2.5" />
                                  <span>สว่าง</span>
                                </>
                              )}
                            </span>
                          </p>
                        </div>
                      </div>

                      {isSelected ? (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      ) : isCurrentlyActive && selection === "auto" ? (
                        <span className="shrink-0 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono-code text-[9.5px] font-semibold text-[var(--text-primary)]">
                          AUTO
                        </span>
                      ) : null}
                    </div>

                    {/* Bead Color Swatches + Gimmick Item Pills */}
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex flex-wrap gap-1">
                        {item.items.length > 0 ? (
                          item.items.map((label) => (
                            <span
                              key={label}
                              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
                            >
                              {label}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10.5px] text-[var(--text-muted)]">
                            {item.subtitle}
                          </span>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center -space-x-1">
                        <span
                          style={{ backgroundColor: item.accent }}
                          title="สีเน้น (Accent)"
                          className="h-3.5 w-3.5 rounded-full border border-[var(--border-strong)]"
                        />
                        {item.beads.slice(0, 4).map((hex, i) => (
                          <span
                            key={i}
                            style={{ backgroundColor: hex }}
                            className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Summary */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3 text-[11px] text-[var(--text-muted)] sm:px-6">
          <span>
            กำลังใช้งาน:{" "}
            <strong className="font-semibold text-[var(--text-primary)]">
              {activeTheme.emoji} {activeTheme.name}
            </strong>{" "}
            {selection === "auto" ? "(อัตโนมัติ)" : "(เลือกเอง)"}
          </span>
          <span className="font-mono-code">กด Esc เพื่อปิด</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
