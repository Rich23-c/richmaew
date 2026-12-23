"use client";

import { Check, ClipboardCopy, Download, Image as ImageIcon, Layers, Palette } from "lucide-react";
import { useState } from "react";
import {
  BEAD_COLORS,
  buildCsvExportContent,
  computeBeadStats,
  formatShoppingListText,
} from "@/lib/perlerData";
import type { BeadPattern } from "@/lib/types";

interface BeadSpecCalculatorProps {
  pattern: BeadPattern;
  activeColorId: string;
  onSelectColor: (colorId: string) => void;
  onRequestPngExport: () => void;
}

export default function BeadSpecCalculator({
  pattern,
  activeColorId,
  onSelectColor,
  onRequestPngExport,
}: BeadSpecCalculatorProps) {
  const [includeSpare10, setIncludeSpare10] = useState(true);
  const [showAllPalette, setShowAllPalette] = useState(false);
  const [copied, setCopied] = useState(false);

  const { items, totalBeads, totalWithSpare, recommendedBoard } = computeBeadStats(
    pattern,
    includeSpare10
  );

  const handleCopyShoppingList = async () => {
    const text = formatShoppingListText(pattern, items, includeSpare10);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvExportContent(pattern, items, includeSpare10);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pattern.name.replace(/[^\w\u0E00-\u0E7F-]+/g, "_")}_beads.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="bead-specs"
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 pb-20 sm:px-6"
      aria-label="สเปกสีมาตรฐานและคำนวณจำนวนเม็ดบีด"
    >
      <div className="candy-shadow rounded-3xl border border-white bg-white/95 p-6 backdrop-blur-sm sm:p-8">
        {/* Header & Action Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-950">
              <Palette className="h-3.5 w-3.5 text-emerald-700" />
              Perler / Hama / Artkal Standard Spec & Real-time Counter
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-slate-900">
              ตารางสเปกสี & คำนวณจำนวนเม็ดบีดอัตโนมัติ
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              แนะนำถาด: <strong className="text-slate-900">{recommendedBoard}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={includeSpare10}
                onChange={(e) => setIncludeSpare10(e.target.checked)}
                className="h-4 w-4 accent-pink-600"
              />
              เผื่อเม็ดบีดสำรอง (+10%)
            </label>

            <button
              type="button"
              onClick={handleCopyShoppingList}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              {copied ? "คัดลอกแล้ว!" : "คัดลอกรายการซื้อ"}
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-cyan-600 bg-cyan-50 px-3.5 py-2 text-xs font-semibold text-cyan-950 transition hover:bg-cyan-100"
            >
              <Download className="h-3.5 w-3.5" />
              ส่งออก CSV
            </button>

            <button
              type="button"
              onClick={onRequestPngExport}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-pink-600 bg-pink-50 px-3.5 py-2 text-xs font-semibold text-pink-950 transition hover:bg-pink-100"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              ส่งออก PNG
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4">
            <p className="text-xs font-semibold text-amber-950">จำนวนเม็ดบีดตามแบบ</p>
            <p className="mt-1 font-heading text-3xl font-bold text-slate-950 tabular-nums">
              {totalBeads.toLocaleString()} <span className="text-sm font-medium">เม็ด</span>
            </p>
          </div>
          <div className="rounded-2xl border border-pink-200 bg-pink-50/90 p-4">
            <p className="text-xs font-semibold text-pink-950">
              {includeSpare10 ? "ยอดสั่งซื้อแนะนำ (+10%)" : "ยอดสั่งซื้อพอดีตามแบบ"}
            </p>
            <p className="mt-1 font-heading text-3xl font-bold text-slate-950 tabular-nums">
              {totalWithSpare.toLocaleString()} <span className="text-sm font-medium">เม็ด</span>
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-200 bg-cyan-50/90 p-4">
            <p className="text-xs font-semibold text-cyan-950">จำนวนสีที่ใช้ในลาย</p>
            <p className="mt-1 font-heading text-3xl font-bold text-slate-950 tabular-nums">
              {items.length} <span className="text-sm font-medium">สี</span>
            </p>
          </div>
        </div>

        {/* Tabs: Used Colors vs Full Palette */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setShowAllPalette(false)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                !showAllPalette ? "bg-white text-slate-950 shadow-xs" : "text-slate-700"
              }`}
            >
              สีที่ใช้ในกระดาน ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setShowAllPalette(true)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                showAllPalette ? "bg-white text-slate-950 shadow-xs" : "text-slate-700"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              ตารางสีมาตรฐานทั้งหมด ({BEAD_COLORS.length})
            </button>
          </div>
        </div>

        {/* Color Table */}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-slate-100 text-slate-900">
              <tr>
                <th className="px-4 py-3 font-bold">ตัวอย่างสี</th>
                <th className="px-4 py-3 font-bold">ชื่อสี (ไทย / EN)</th>
                <th className="px-4 py-3 font-bold">รหัสมาตรฐาน (Perler / Hama / Artkal)</th>
                <th className="px-4 py-3 font-bold">Hex / RGB</th>
                <th className="px-4 py-3 font-bold">สัดส่วน</th>
                <th className="px-4 py-3 text-right font-bold">จำนวนเม็ดบีด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {(showAllPalette
                ? BEAD_COLORS.map((spec) => {
                    const found = items.find((i) => i.spec.id === spec.id);
                    return (
                      found || {
                        spec,
                        count: 0,
                        countWithSpare: 0,
                        percentage: 0,
                      }
                    );
                  })
                : items
              ).map((item) => {
                const isSelected = item.spec.id === activeColorId;
                return (
                  <tr
                    key={item.spec.id}
                    onClick={() => onSelectColor(item.spec.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? "bg-pink-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 shadow-xs"
                        style={{ backgroundColor: item.spec.hex }}
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-white/80" />
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-950">{item.spec.nameTh}</div>
                      <div className="text-[11px] text-slate-600">{item.spec.nameEn}</div>
                    </td>
                    <td className="px-4 py-3 font-mono-code font-semibold text-slate-800">
                      {item.spec.perlerCode} / {item.spec.hamaCode} / {item.spec.artkalCode}
                    </td>
                    <td className="px-4 py-3 font-mono-code text-[11px] text-slate-700 tabular-nums">
                      <div>{item.spec.hex}</div>
                      <div>rgb({item.spec.rgb.join(", ")})</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, item.percentage)}%`,
                              backgroundColor:
                                item.spec.hex === "#FFFFFF" ? "#64748B" : item.spec.hex,
                            }}
                          />
                        </div>
                        <span className="font-mono-code text-[11px] font-semibold text-slate-800 tabular-nums">
                          {item.percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono-code text-sm font-bold text-slate-950 tabular-nums">
                      {item.countWithSpare.toLocaleString()} เม็ด
                      {includeSpare10 && item.count > 0 && (
                        <span className="block text-[10px] font-normal text-slate-600">
                          (จากแบบ {item.count})
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {!showAllPalette && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-600">
                    ยังไม่มีเม็ดบีดบนกระดาน 3D ลองกดวางเม็ดบีดหรือให้ AI ออกแบบลายได้เลย!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
