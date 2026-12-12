"use client";

import { Camera, CheckCircle2, Grid3X3, Sparkles, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BeadCounts } from "@/lib/types";

interface BeadTone {
  name: string;
  rgb: [number, number, number];
  hex: string;
}

const MONOCHROME_PALETTE: BeadTone[] = [
  { name: "Obsidian Black", rgb: [18, 18, 18], hex: "#121212" },
  { name: "Charcoal Gray", rgb: [82, 82, 82], hex: "#525252" },
  { name: "Stone Gray", rgb: [156, 156, 156], hex: "#9c9c9c" },
  { name: "Warm Cream", rgb: [222, 222, 222], hex: "#dedede" },
  { name: "Pure White", rgb: [248, 248, 248], hex: "#f8f8f8" },
];

type TemplateId = "none" | "heart_8" | "cat_8";

const PATTERNS: Record<Exclude<TemplateId, "none">, { label: string; size: number; matrix: string[] }> = {
  heart_8: {
    label: "หัวใจมินิมอล (8×8)",
    size: 8,
    matrix: [
      ".##..##.",
      "#ww##ww#",
      "#wwwwww#",
      "#wggggw#",
      ".#wwww#.",
      "..#ww#..",
      "...##...",
      "........",
    ],
  },
  cat_8: {
    label: "หน้าแมวขาวดำ (8×8)",
    size: 8,
    matrix: [
      "#......#",
      "##....##",
      "#wwwwww#",
      "#w#ww#w#",
      "#wwwwww#",
      "#wwggww#",
      ".######.",
      "........",
    ],
  },
};

function charToToneName(ch: string): string | null {
  if (ch === "#") return "Obsidian Black";
  if (ch === "g") return "Stone Gray";
  if (ch === "w") return "Pure White";
  return null;
}

function nearestPaletteTone(r: number, g: number, b: number): BeadTone {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  let best = MONOCHROME_PALETTE[0];
  let bestDist = Infinity;
  for (const tone of MONOCHROME_PALETTE) {
    const tLum = 0.299 * tone.rgb[0] + 0.587 * tone.rgb[1] + 0.114 * tone.rgb[2];
    const dist = Math.abs(lum - tLum);
    if (dist < bestDist) {
      bestDist = dist;
      best = tone;
    }
  }
  return best;
}

interface ScanReport {
  gridSize: number;
  totalDetected: number;
  beadCounts: BeadCounts;
  matchedCount: number | null;
  targetTotal: number | null;
  matchPercent: number | null;
  remainingNeeded: BeadCounts;
  snapshotDataUrl: string;
}

export default function PegboardScanner({
  onUseScanForPost,
}: {
  onUseScanForPost: (payload: { imageDataUrl: string; beadCounts: BeadCounts }) => void;
}) {
  const [gridSize, setGridSize] = useState<number>(8);
  const [templateId, setTemplateId] = useState<TemplateId>("heart_8");
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string>("");
  const [report, setReport] = useState<ScanReport | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runCanvasAnalysis = useCallback(
    (imgSrc: string, size: number, tplId: TemplateId) => {
      setIsScanning(true);
      const img = new Image();
      img.onload = () => {
        const analysisDim = 480;
        const off = document.createElement("canvas");
        off.width = analysisDim;
        off.height = analysisDim;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) {
          setIsScanning(false);
          return;
        }

        // Center-crop image into a clean square pegboard frame
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        octx.drawImage(img, sx, sy, minSide, minSide, 0, 0, analysisDim, analysisDim);

        const imgData = octx.getImageData(0, 0, analysisDim, analysisDim).data;
        const cellPx = analysisDim / size;

        // First pass: estimate pegboard background luminance from cell border midpoints
        const borderLums: number[] = [];
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const px = Math.min(analysisDim - 1, Math.floor(c * cellPx + 2));
            const py = Math.min(analysisDim - 1, Math.floor(r * cellPx + 2));
            const i = (py * analysisDim + px) * 4;
            borderLums.push(0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2]);
          }
        }
        borderLums.sort((a, b) => a - b);
        const bgLum = borderLums[Math.floor(borderLums.length * 0.5)] ?? 232;

        // Second pass: sample bead ring (32%–42% radius) vs center peg hole (0%–14% radius)
        const detectedGrid: (BeadTone | null)[][] = [];
        const beadCounts: BeadCounts = {};
        let totalDetected = 0;

        for (let r = 0; r < size; r++) {
          const rowArr: (BeadTone | null)[] = [];
          for (let c = 0; c < size; c++) {
            const cx = (c + 0.5) * cellPx;
            const cy = (r + 0.5) * cellPx;

            let ringR = 0;
            let ringG = 0;
            let ringB = 0;
            let ringCount = 0;
            let holeLumSum = 0;
            let holeCount = 0;

            const x0 = Math.max(0, Math.floor(c * cellPx));
            const x1 = Math.min(analysisDim - 1, Math.ceil((c + 1) * cellPx));
            const y0 = Math.max(0, Math.floor(r * cellPx));
            const y1 = Math.min(analysisDim - 1, Math.ceil((r + 1) * cellPx));

            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                const dist = Math.hypot(x - cx, y - cy) / cellPx;
                const i = (y * analysisDim + x) * 4;
                const red = imgData[i];
                const green = imgData[i + 1];
                const blue = imgData[i + 2];
                const lum = 0.299 * red + 0.587 * green + 0.114 * blue;

                if (dist >= 0.24 && dist <= 0.42) {
                  ringR += red;
                  ringG += green;
                  ringB += blue;
                  ringCount++;
                } else if (dist <= 0.14) {
                  holeLumSum += lum;
                  holeCount++;
                }
              }
            }

            const avgR = ringCount ? ringR / ringCount : bgLum;
            const avgG = ringCount ? ringG / ringCount : bgLum;
            const avgB = ringCount ? ringB / ringCount : bgLum;
            const ringLum = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
            const holeLum = holeCount ? holeLumSum / holeCount : ringLum;

            // Detect placed bead via ring contrast against board background or hollow center hole signature
            const bgContrast = Math.abs(ringLum - bgLum);
            const holeSignature = Math.abs(ringLum - holeLum);
            const isPlaced = bgContrast > 16 || holeSignature > 14;

            if (isPlaced) {
              const tone = nearestPaletteTone(avgR, avgG, avgB);
              rowArr.push(tone);
              beadCounts[tone.name] = (beadCounts[tone.name] || 0) + 1;
              totalDetected++;
            } else {
              rowArr.push(null);
            }
          }
          detectedGrid.push(rowArr);
        }

        // Compare against target pattern if selected and sizes match
        const tpl = tplId !== "none" ? PATTERNS[tplId] : null;
        let matchedCount: number | null = null;
        let targetTotal: number | null = null;
        const remainingNeeded: BeadCounts = {};

        if (tpl && tpl.size === size) {
          matchedCount = 0;
          targetTotal = 0;
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const expectedName = charToToneName(tpl.matrix[r][c]);
              const actual = detectedGrid[r][c];
              if (expectedName) {
                targetTotal++;
                if (actual && actual.name === expectedName) {
                  matchedCount++;
                } else {
                  remainingNeeded[expectedName] = (remainingNeeded[expectedName] || 0) + 1;
                }
              }
            }
          }
        }

        // Draw visual detection overlay onto visible canvas
        const out = overlayCanvasRef.current;
        if (out) {
          out.width = analysisDim;
          out.height = analysisDim;
          const ctx = out.getContext("2d");
          if (ctx) {
            ctx.drawImage(off, 0, 0);
            ctx.strokeStyle = "rgba(10,10,10,0.16)";
            ctx.lineWidth = 1;
            for (let k = 0; k <= size; k++) {
              const pos = k * cellPx;
              ctx.beginPath();
              ctx.moveTo(pos, 0);
              ctx.lineTo(pos, analysisDim);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(0, pos);
              ctx.lineTo(analysisDim, pos);
              ctx.stroke();
            }

            for (let r = 0; r < size; r++) {
              for (let c = 0; c < size; c++) {
                const cx = (c + 0.5) * cellPx;
                const cy = (r + 0.5) * cellPx;
                const actual = detectedGrid[r][c];
                const expectedName = tpl && tpl.size === size ? charToToneName(tpl.matrix[r][c]) : null;

                if (actual) {
                  ctx.beginPath();
                  ctx.arc(cx, cy, cellPx * 0.37, 0, Math.PI * 2);
                  ctx.strokeStyle = actual.name === "Obsidian Black" ? "#ffffff" : "#0a0a0a";
                  ctx.lineWidth = 2;
                  ctx.stroke();
                }

                // Highlight missing beads needed for the selected template
                if (expectedName && (!actual || actual.name !== expectedName)) {
                  ctx.strokeStyle = "#0a0a0a";
                  ctx.lineWidth = 2;
                  const d = cellPx * 0.18;
                  ctx.beginPath();
                  ctx.moveTo(cx - d, cy - d);
                  ctx.lineTo(cx + d, cy + d);
                  ctx.moveTo(cx + d, cy - d);
                  ctx.lineTo(cx - d, cy + d);
                  ctx.stroke();
                }
              }
            }
          }
        }

        const matchPercent =
          matchedCount !== null && targetTotal && targetTotal > 0
            ? Math.round((matchedCount / targetTotal) * 100)
            : null;

        setReport({
          gridSize: size,
          totalDetected,
          beadCounts,
          matchedCount,
          targetTotal,
          matchPercent,
          remainingNeeded,
          snapshotDataUrl: off.toDataURL("image/png"),
        });
        setIsScanning(false);
      };
      img.onerror = () => setIsScanning(false);
      img.src = imgSrc;
    },
    []
  );

  // Generate realistic synthetic pegboard sample with missing corner beads for live demonstration
  const loadDemoPegboard = useCallback(() => {
    const dim = 480;
    const size = 8;
    const cell = dim / size;
    const c = document.createElement("canvas");
    c.width = dim;
    c.height = dim;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // White translucent pegboard background
    ctx.fillStyle = "#e7e7e7";
    ctx.fillRect(0, 0, dim, dim);

    const tpl = PATTERNS.heart_8.matrix;
    for (let r = 0; r < size; r++) {
      for (let col = 0; col < size; col++) {
        const cx = (col + 0.5) * cell;
        const cy = (r + 0.5) * cell;

        // Draw empty plastic peg
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.09, 0, Math.PI * 2);
        ctx.fillStyle = "#c8c8c8";
        ctx.fill();

        const ch = tpl[r][col];
        // Intentionally omit 2 bottom beads so pattern diff & remaining count clearly demonstrate
        const skipForDemo = r === 6 && (col === 3 || col === 4);
        if (ch !== "." && !skipForDemo) {
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.39, 0, Math.PI * 2);
          ctx.fillStyle = ch === "#" ? "#121212" : ch === "g" ? "#9c9c9c" : "#fafafa";
          ctx.fill();
          ctx.strokeStyle = "#262626";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.14, 0, Math.PI * 2);
          ctx.fillStyle = "#e7e7e7";
          ctx.fill();
        }
      }
    }

    const demoUrl = c.toDataURL("image/png");
    setGridSize(8);
    setTemplateId("heart_8");
    setSourcePreviewUrl(demoUrl);
    runCanvasAnalysis(demoUrl, 8, "heart_8");
  }, [runCanvasAnalysis]);

  useEffect(() => {
    loadDemoPegboard();
  }, [loadDemoPegboard]);

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      if (url) {
        setSourcePreviewUrl(url);
        runCanvasAnalysis(url, gridSize, templateId);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section id="scanner" className="border-t border-neutral-200 bg-neutral-50/60 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700">
              <Grid3X3 className="h-3.5 w-3.5" />
              Canvas Computer Vision • Pegboard Scanner
            </span>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              สแกนและวิเคราะห์ถาดเม็ดบีดอัตโนมัติ
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
              อัปโหลดหรือถ่ายรูปถาดวางเม็ดบีด ระบบจะตรวจจับตารางปุ่มหนาม ระบุตำแหน่งและแยกโทนสี พร้อมคำนวณจำนวนเม็ดบีดที่ยังขาดเมื่อเทียบกับแพทเทิร์น
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              <Camera className="h-4 w-4" />
              <span>อัปโหลด / ถ่ายรูปถาด</span>
            </button>
            <button
              type="button"
              onClick={loadDemoPegboard}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100"
            >
              <Sparkles className="h-4 w-4" />
              <span>ใช้ถาดทดสอบ</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Controls & Visual Detection Canvas */}
          <div className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="gridSizeSelect" className="text-xs font-semibold text-neutral-700">
                  ขนาดตารางถาด:
                </label>
                <select
                  id="gridSizeSelect"
                  value={gridSize}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value);
                    setGridSize(nextSize);
                    if (sourcePreviewUrl) runCanvasAnalysis(sourcePreviewUrl, nextSize, templateId);
                  }}
                  className="rounded-full border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-900 focus:border-neutral-950 focus:outline-none"
                >
                  <option value={8}>8 × 8 ช่อง (Demo / Coaster)</option>
                  <option value={12}>12 × 12 ช่อง</option>
                  <option value={16}>16 × 16 ช่อง (มินิถาด)</option>
                  <option value={24}>24 × 24 ช่อง</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="templateSelect" className="text-xs font-semibold text-neutral-700">
                  เทียบแพทเทิร์น:
                </label>
                <select
                  id="templateSelect"
                  value={templateId}
                  onChange={(e) => {
                    const nextTpl = e.target.value as TemplateId;
                    const nextSize = nextTpl !== "none" ? PATTERNS[nextTpl].size : gridSize;
                    setTemplateId(nextTpl);
                    setGridSize(nextSize);
                    if (sourcePreviewUrl) runCanvasAnalysis(sourcePreviewUrl, nextSize, nextTpl);
                  }}
                  className="rounded-full border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-900 focus:border-neutral-950 focus:outline-none"
                >
                  <option value="none">ไม่เทียบแบบ (นับเม็ดที่ตรวจพบทั้งหมด)</option>
                  <option value="heart_8">หัวใจมินิมอล 8×8</option>
                  <option value="cat_8">หน้าแมวขาวดำ 8×8</option>
                </select>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
              <canvas
                ref={overlayCanvasRef}
                className="mx-auto block aspect-square w-full max-w-[440px] object-contain"
              />
              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-semibold text-neutral-900">
                  กำลังวิเคราะห์เม็ดบีดบนถาด...
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500">
              <span>วงกลมทึบ = ตำแหน่งที่ตรวจพบเม็ดบีด</span>
              <span>กากบาท (×) = จุดที่ยังวางไม่ครบ/ไม่ตรงกับแบบ</span>
            </div>
          </div>

          {/* Right: Bead Count Breakdown & Actions */}
          <div className="flex flex-col justify-between space-y-5 rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="text-xs text-neutral-500">จำนวนเม็ดบีดที่ตรวจพบ</div>
                  <div className="mt-1 font-heading text-2xl font-bold text-neutral-950 tabular-nums">
                    {report ? report.totalDetected : 0} เม็ด
                  </div>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="text-xs text-neutral-500">ความตรงกับแพทเทิร์น</div>
                  <div className="mt-1 font-heading text-2xl font-bold text-neutral-950 tabular-nums">
                    {report && report.matchPercent !== null ? `${report.matchPercent}%` : "สแกนอิสระ"}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-heading text-sm font-bold text-neutral-950">
                  สรุปจำนวนเม็ดบีดแยกตามโทนสี
                </h3>
                <div className="mt-2.5 space-y-2">
                  {report && Object.keys(report.beadCounts).length > 0 ? (
                    Object.entries(report.beadCounts).map(([toneName, count]) => {
                      const swatch = MONOCHROME_PALETTE.find((p) => p.name === toneName);
                      return (
                        <div
                          key={toneName}
                          className="flex items-center justify-between rounded-xl border border-neutral-200 px-3.5 py-2 text-xs"
                        >
                          <span className="flex items-center gap-2.5 font-medium text-neutral-800">
                            <span
                              className="h-4 w-4 rounded-full border border-neutral-400"
                              style={{ backgroundColor: swatch?.hex || "#0a0a0a" }}
                            />
                            {toneName}
                          </span>
                          <span className="font-mono-code font-semibold text-neutral-950 tabular-nums">
                            {count} เม็ด
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-xl border border-dashed border-neutral-300 p-4 text-center text-xs text-neutral-500">
                      ยังไม่มีข้อมูลเม็ดบีด ลองอัปโหลดภาพหรือกด &ldquo;ใช้ถาดทดสอบ&rdquo;
                    </div>
                  )}
                </div>
              </div>

              {report && Object.keys(report.remainingNeeded).length > 0 && (
                <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-4 text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>จำนวนเม็ดบีดที่ยังต้องวางเพิ่มให้ครบแพทเทิร์น</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {Object.entries(report.remainingNeeded).map(([tone, qty]) => (
                      <span
                        key={tone}
                        className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono-code text-[11px] tabular-nums"
                      >
                        {tone}: +{qty}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!report || report.totalDetected === 0}
              onClick={() => {
                if (!report) return;
                onUseScanForPost({
                  imageDataUrl: report.snapshotDataUrl,
                  beadCounts: report.beadCounts,
                });
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <Upload className="h-4 w-4" />
              <span>นำผลสแกนนี้ไปโพสต์ลงแกลเลอรี</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
