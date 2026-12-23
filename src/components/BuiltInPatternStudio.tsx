"use client";

import {
  Dices,
  Eraser,
  FlipHorizontal2,
  Grid,
  ImagePlus,
  PaintBucket,
  Palette,
  Pencil,
  Pipette,
  Sparkles,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  addBlackOutlineToPattern,
  BUILTIN_PRESETS,
  convertImageToBeadPattern,
  floodFillGrid,
  generateProceduralCandyPattern,
  remapPatternTone,
  resizePatternGrid,
} from "@/lib/localStudioEngine";
import { BEAD_COLOR_MAP, BEAD_COLORS } from "@/lib/perlerData";
import type { BeadPattern, ColorToneTheme } from "@/lib/types";

interface BuiltInPatternStudioProps {
  pattern: BeadPattern;
  activeColorId: string;
  onSelectColor: (colorId: string) => void;
  onUpdatePattern: (next: BeadPattern) => void;
}

type StudioTab = "presets" | "converter" | "editor";
type EditorTool = "draw" | "erase" | "fill" | "eyedropper";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB strict cap
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

const TONE_OPTIONS: Array<{ id: ColorToneTheme; label: string; badgeClass: string }> = [
  { id: "pastel", label: "พาสเทล", badgeClass: "bg-pink-100 text-pink-950 border-pink-300" },
  { id: "rainbow", label: "เรนโบว์", badgeClass: "bg-cyan-100 text-cyan-950 border-cyan-300" },
  { id: "warm", label: "โทนอบอุ่น", badgeClass: "bg-orange-100 text-orange-950 border-orange-300" },
  { id: "christmas", label: "คริสต์มาส", badgeClass: "bg-emerald-100 text-emerald-950 border-emerald-300" },
  { id: "halloween", label: "ฮาโลวีน", badgeClass: "bg-purple-100 text-purple-950 border-purple-300" },
];

export default function BuiltInPatternStudio({
  pattern,
  activeColorId,
  onSelectColor,
  onUpdatePattern,
}: BuiltInPatternStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>("presets");
  const [editorTool, setEditorTool] = useState<EditorTool>("draw");
  const [mirrorMode, setMirrorMode] = useState(false);
  const [isPaintingDrag, setIsPaintingDrag] = useState(false);

  const [selectedTone, setSelectedTone] = useState<ColorToneTheme>("pastel");
  const [converterRes, setConverterRes] = useState(20);
  const [skipWhiteBg, setSkipWhiteBg] = useState(true);
  const [uploadError, setUploadError] = useState("");
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleApplyCell = (r: number, c: number) => {
    const val = pattern.grid[r]?.[c] || "";
    if (editorTool === "eyedropper") {
      if (val) {
        onSelectColor(val);
        setEditorTool("draw");
      }
      return;
    }

    if (editorTool === "fill") {
      const filled = floodFillGrid(pattern.grid, r, c, activeColorId);
      onUpdatePattern({ ...pattern, grid: filled });
      return;
    }

    const nextColor = editorTool === "erase" ? "" : activeColorId;
    const nextGrid = pattern.grid.map((row) => [...row]);
    nextGrid[r][c] = nextColor;
    if (mirrorMode) {
      const mirrorC = pattern.width - 1 - c;
      if (mirrorC >= 0 && mirrorC < pattern.width) {
        nextGrid[r][mirrorC] = nextColor;
      }
    }
    onUpdatePattern({ ...pattern, grid: nextGrid });
  };

  const processDataUrlWithCanvas = (dataUrl: string, title: string, resolution = converterRes) => {
    const img = new Image();
    img.onload = () => {
      const converted = convertImageToBeadPattern(img, resolution, skipWhiteBg, title);
      onUpdatePattern(converted);
    };
    img.onerror = () => {
      setUploadError("ไม่สามารถอ่านไฟล์รูปภาพนี้ได้ กรุณาลองไฟล์ PNG/JPG/WebP อื่น");
    };
    img.src = dataUrl;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setUploadError("รองรับเฉพาะไฟล์ภาพ PNG, JPG หรือ WebP เท่านั้น");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("ไฟล์ขนาดใหญ่เกิน 5 MB กรุณาย่อรูปภาพก่อนอัปโหลด");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      setLastPreviewUrl(result);
      processDataUrlWithCanvas(result, file.name, converterRes);
    };
    reader.readAsDataURL(file);
  };

  const handleDemoSampleImage = () => {
    setUploadError("");
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 160, 160);
    // Draw a cheerful rainbow candy lollipop icon purely client-side
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(74, 96, 12, 52);
    ctx.fillStyle = "#EC4899";
    ctx.beginPath();
    ctx.arc(80, 62, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(80, 62, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#06B6D4";
    ctx.beginPath();
    ctx.arc(80, 62, 15, 0, Math.PI * 2);
    ctx.fill();
    const url = c.toDataURL("image/png");
    setLastPreviewUrl(url);
    processDataUrlWithCanvas(url, "ลูกกวาดแคนดี้", converterRes);
  };

  return (
    <section
      id="pattern-studio"
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6"
      aria-label="สตูดิโอออกแบบลายเม็ดบีดในตัว"
    >
      <div className="candy-shadow overflow-hidden rounded-3xl border border-white bg-white/95 p-6 backdrop-blur-sm sm:p-8">
        {/* Studio Header & Mode Tabs */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-xs font-bold text-pink-950">
              <Sparkles className="h-3.5 w-3.5 text-pink-700" />
              100% Client-Side • Offline Pattern Studio
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-slate-950">
              เครื่องมือออกแบบ & แปลงลายเม็ดบีดในตัว
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              เลือกลายสำเร็จรูป แปลงรูปภาพจากเครื่องด้วย HTML5 Canvas หรือวาดแก้ไขทีละเม็ด (ซิงก์กับกระดาน 3D ทันที)
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("presets")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === "presets" ? "bg-slate-950 text-white shadow-xs" : "text-slate-700"
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              คลังลายสำเร็จรูป ({BUILTIN_PRESETS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("converter")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === "converter" ? "bg-pink-600 text-white shadow-xs" : "text-slate-700"
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              แปลงรูปภาพเป็นเม็ดบีด
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("editor")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === "editor" ? "bg-cyan-600 text-white shadow-xs" : "text-slate-700"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Pixel Editor
            </button>
          </div>
        </div>

        {/* TAB 1: Built-in Presets & Resize & Procedural Tone */}
        {activeTab === "presets" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BUILTIN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdatePattern(preset.build())}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-50/60"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-xs">
                    {preset.emoji}
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-slate-900">{preset.labelTh}</p>
                    <p className="text-[11px] font-medium text-slate-600">คลิกวางบนกระดาน 3D</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Quick Size & Auto-Color Controls */}
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900">ปรับขนาดกระดาน:</span>
                {[12, 15, 20, 29].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onUpdatePattern(resizePatternGrid(pattern, sz))}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono-code text-xs font-bold tabular-nums transition ${
                      pattern.width === sz
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {sz}×{sz}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900">โทนสีอัตโนมัติ:</span>
                {TONE_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedTone(t.id);
                      onUpdatePattern(remapPatternTone(pattern, t.id));
                    }}
                    className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                      selectedTone === t.id ? `${t.badgeClass} shadow-xs` : "border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePattern(generateProceduralCandyPattern(selectedTone, pattern.width))
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-orange-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95"
                >
                  <Dices className="h-3.5 w-3.5" />
                  สุ่มลายใหม่
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePattern(addBlackOutlineToPattern(pattern))}
                  className="cursor-pointer rounded-xl border border-slate-900 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-100"
                >
                  + เติมขอบสีดำ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Client-Side HTML5 Canvas Image-to-Bead Converter */}
        {activeTab === "converter" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-dashed border-cyan-400 bg-cyan-50/50 p-6">
              <h3 className="font-heading text-base font-bold text-slate-900">
                อัปโหลดภาพจากเครื่อง (PNG / JPG / WebP ไม่เกิน 5 MB)
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                ประมวลผลทั้งหมดภายใน HTML5 Canvas ของเบราว์เซอร์คุณเอง ไม่อัปโหลดภาพไปยังเซิร์ฟเวอร์ใดๆ
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Upload className="h-4 w-4" />
                  เลือกรูปภาพจากเครื่อง
                </button>
                <button
                  type="button"
                  onClick={handleDemoSampleImage}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-pink-400 bg-white px-4 py-2.5 text-xs font-bold text-pink-900 hover:bg-pink-50"
                >
                  <Sparkles className="h-4 w-4 text-pink-600" />
                  ทดลองแปลงภาพลูกกวาดตัวอย่าง
                </button>
              </div>

              {uploadError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900">
                  {uploadError}
                </p>
              )}

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-900">
                    ความละเอียดถาด (Pixel Resolution):{" "}
                    <span className="font-mono-code tabular-nums">
                      {converterRes}×{converterRes}
                    </span>
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[12, 15, 20, 25, 29].map((res) => (
                      <button
                        key={res}
                        type="button"
                        onClick={() => {
                          setConverterRes(res);
                          if (lastPreviewUrl) {
                            processDataUrlWithCanvas(lastPreviewUrl, pattern.name, res);
                          }
                        }}
                        className={`cursor-pointer rounded-xl border px-3 py-1 font-mono-code text-xs font-bold tabular-nums ${
                          converterRes === res
                            ? "border-cyan-700 bg-cyan-600 text-white"
                            : "border-slate-300 bg-white text-slate-800"
                        }`}
                      >
                        {res}×{res}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={skipWhiteBg}
                    onChange={(e) => setSkipWhiteBg(e.target.checked)}
                    className="h-4 w-4 accent-cyan-600"
                  />
                  ตัดพื้นหลังสีขาวสว่างออกอัตโนมัติ (ปล่อยเป็นหมุดว่าง)
                </label>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
              {lastPreviewUrl ? (
                <>
                  <p className="mb-2 text-xs font-bold text-slate-800">ภาพต้นฉบับที่นำเข้า (Client-side)</p>
                  <img
                    src={lastPreviewUrl}
                    alt="ภาพต้นฉบับสำหรับแปลงเป็นเม็ดบีด"
                    className="max-h-48 rounded-2xl border border-slate-200 bg-white object-contain p-2 shadow-xs"
                  />
                  <p className="mt-3 text-xs font-semibold text-emerald-800">
                    แปลงลงกระดาน 3D ด้านล่างเรียบร้อยแล้ว!
                  </p>
                </>
              ) : (
                <p className="text-xs text-slate-600">
                  อัปโหลดภาพหรือกด &quot;ทดลองแปลงภาพลูกกวาดตัวอย่าง&quot; เพื่อดูผลลัพธ์บนกระดาน 3D ทันที
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Interactive 2D Pixel Editor (Synced 1:1 with 3D Pegboard) */}
        {activeTab === "editor" && (
          <div className="mt-6 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditorTool("draw")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    editorTool === "draw" ? "bg-slate-950 text-white" : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  วาด
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool("erase")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    editorTool === "erase" ? "bg-rose-600 text-white" : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  ลบ
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool("fill")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    editorTool === "fill" ? "bg-cyan-600 text-white" : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  <PaintBucket className="h-3.5 w-3.5" />
                  เติมสี (Fill)
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool("eyedropper")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    editorTool === "eyedropper" ? "bg-amber-500 text-slate-950" : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  <Pipette className="h-3.5 w-3.5" />
                  ดูดสี
                </button>
                <button
                  type="button"
                  onClick={() => setMirrorMode((m) => !m)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    mirrorMode
                      ? "border-pink-600 bg-pink-600 text-white"
                      : "border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Mirror ซ้าย-ขวา {mirrorMode ? "(เปิด)" : "(ปิด)"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Palette className="h-4 w-4 text-slate-700" />
                {BEAD_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectColor(c.id);
                      if (editorTool === "erase" || editorTool === "eyedropper") setEditorTool("draw");
                    }}
                    title={`${c.nameTh} (${c.perlerCode})`}
                    aria-label={`เลือกสี ${c.nameTh}`}
                    style={{ backgroundColor: c.hex }}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 transition ${
                      activeColorId === c.id ? "scale-115 border-slate-950 ring-2 ring-pink-400" : "border-slate-300"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Interactive Pixel Grid */}
            <div
              onPointerUp={() => setIsPaintingDrag(false)}
              onPointerLeave={() => setIsPaintingDrag(false)}
              className="flex justify-center overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100/70 p-4"
            >
              <div
                className="grid select-none gap-1 rounded-2xl border border-slate-300 bg-white p-3 shadow-xs"
                style={{ gridTemplateColumns: `repeat(${pattern.width}, minmax(0, 1fr))` }}
              >
                {pattern.grid.flatMap((row, r) =>
                  row.map((cell, c) => {
                    const spec = cell ? BEAD_COLOR_MAP.get(cell) : null;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onPointerDown={() => {
                          setIsPaintingDrag(true);
                          handleApplyCell(r, c);
                        }}
                        onPointerEnter={() => {
                          if (isPaintingDrag && (editorTool === "draw" || editorTool === "erase")) {
                            handleApplyCell(r, c);
                          }
                        }}
                        aria-label={`ช่องแถว ${r + 1} คอลัมน์ ${c + 1}`}
                        style={{ backgroundColor: spec ? spec.hex : "#F1F5F9" }}
                        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-slate-300/80 transition hover:scale-110 sm:h-6 sm:w-6"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            spec ? "bg-white/80" : "bg-slate-300"
                          }`}
                        />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
