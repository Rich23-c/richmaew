"use client";

import {
  Camera,
  Eraser,
  Flame,
  Grid,
  Paintbrush,
  RotateCcw,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BEAD_COLOR_MAP, BEAD_COLORS, DEFAULT_PATTERN, FESTIVE_THEMES } from "@/lib/perlerData";
import type { BeadPattern, FestiveThemeId } from "@/lib/types";

interface ThreePegboardWorkbenchProps {
  pattern: BeadPattern;
  themeId: FestiveThemeId;
  activeColorId: string;
  onSelectColor: (colorId: string) => void;
  onUpdatePattern: (next: BeadPattern) => void;
  exportPngSignal: number;
}

export default function ThreePegboardWorkbench({
  pattern,
  themeId,
  activeColorId,
  onSelectColor,
  onUpdatePattern,
  exportPngSignal,
}: ThreePegboardWorkbenchProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [meltMode, setMeltMode] = useState<"pixel" | "flat">("pixel");
  const [toolMode, setToolMode] = useState<"orbit" | "paint" | "erase">("orbit");
  const [zoom, setZoom] = useState(1);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const toolModeRef = useRef(toolMode);
  const activeColorRef = useRef(activeColorId);
  const patternRef = useRef(pattern);
  const zoomRef = useRef(zoom);

  useEffect(() => {
    toolModeRef.current = toolMode;
  }, [toolMode]);
  useEffect(() => {
    activeColorRef.current = activeColorId;
  }, [activeColorId]);
  useEffect(() => {
    patternRef.current = pattern;
  }, [pattern]);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const handleExportPng = useCallback(() => {
    const renderer = rendererRef.current;
    if (renderer) {
      const url = renderer.domElement.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${patternRef.current.name.replace(/[^\w\u0E00-\u0E7F-]+/g, "_")}_3D.png`;
      a.click();
      return;
    }

    // Fallback 2D canvas PNG export if WebGL is unavailable
    const cell = 24;
    const pad = 20;
    const c = document.createElement("canvas");
    c.width = patternRef.current.width * cell + pad * 2;
    c.height = patternRef.current.height * cell + pad * 2;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, c.width, c.height);
    for (let r = 0; r < patternRef.current.height; r++) {
      for (let col = 0; col < patternRef.current.width; col++) {
        const id = patternRef.current.grid[r][col];
        const cx = pad + col * cell + cell / 2;
        const cy = pad + r * cell + cell / 2;
        if (id && BEAD_COLOR_MAP.has(id)) {
          ctx.fillStyle = BEAD_COLOR_MAP.get(id)!.hex;
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(15,23,42,0.2)";
          ctx.stroke();
        }
      }
    }
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${patternRef.current.name.replace(/[^\w\u0E00-\u0E7F-]+/g, "_")}_2D.png`;
    a.click();
  }, []);

  useEffect(() => {
    if (exportPngSignal > 0) {
      handleExportPng();
    }
  }, [exportPngSignal, handleExportPng]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    rendererRef.current = renderer;
    setWebglUnavailable(false);

    const w = Math.max(300, container.clientWidth || 640);
    const h = Math.max(360, container.clientHeight || 440);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 200);
    const maxDim = Math.max(pattern.width, pattern.height);
    const baseDist = Math.max(15, maxDim * 1.38);
    camera.position.set(0, baseDist * 0.72, baseDist * 0.78);
    camera.lookAt(0, 0, 0);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(10, 18, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rim.position.set(-10, 8, -10);
    scene.add(rim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const spacing = 1;
    const boardW = pattern.width * spacing + 1.1;
    const boardH = pattern.height * spacing + 1.1;

    // Pegboard Base Plate
    const plateGeo = new THREE.BoxGeometry(boardW, 0.34, boardH);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.04,
      transparent: true,
      opacity: 0.94,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.18;
    rootGroup.add(plate);

    // Subtle colored border frame on pegboard
    const frameGeo = new THREE.BoxGeometry(boardW + 0.25, 0.24, boardH + 0.25);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.y = -0.24;
    rootGroup.add(frame);

    // Instanced Peg Pins
    const totalCells = pattern.width * pattern.height;
    const pinGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.46, 10);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 });
    const pinInst = new THREE.InstancedMesh(pinGeo, pinMat, totalCells);
    const dummy = new THREE.Object3D();
    let pIdx = 0;
    const halfW = (pattern.width - 1) / 2;
    const halfH = (pattern.height - 1) / 2;

    for (let r = 0; r < pattern.height; r++) {
      for (let c = 0; c < pattern.width; c++) {
        dummy.position.set((c - halfW) * spacing, 0.16, (r - halfH) * spacing);
        dummy.updateMatrix();
        pinInst.setMatrixAt(pIdx++, dummy.matrix);
      }
    }
    pinInst.instanceMatrix.needsUpdate = true;
    rootGroup.add(pinInst);

    // Shared Hollow Bead Geometry
    const outer = new THREE.Shape();
    outer.absarc(0, 0, 0.44, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, meltMode === "flat" ? 0.05 : 0.16, 0, Math.PI * 2, true);
    outer.holes.push(hole);
    const beadGeo = new THREE.ExtrudeGeometry(outer, {
      depth: meltMode === "flat" ? 0.34 : 0.56,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: meltMode === "flat" ? 0.05 : 0.035,
      bevelThickness: meltMode === "flat" ? 0.04 : 0.035,
    });
    beadGeo.rotateX(-Math.PI / 2);

    // Build InstancedMesh per distinct active color for fast 60fps rendering
    const byColor = new Map<string, Array<[number, number]>>();
    for (let r = 0; r < pattern.height; r++) {
      for (let c = 0; c < pattern.width; c++) {
        const id = pattern.grid[r]?.[c];
        if (id && BEAD_COLOR_MAP.has(id)) {
          if (!byColor.has(id)) byColor.set(id, []);
          byColor.get(id)!.push([r, c]);
        }
      }
    }

    for (const [colorId, coords] of byColor.entries()) {
      const spec = BEAD_COLOR_MAP.get(colorId)!;
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.hex),
        roughness: meltMode === "flat" ? 0.22 : 0.36,
        metalness: 0.05,
      });
      const inst = new THREE.InstancedMesh(beadGeo, mat, coords.length);
      coords.forEach(([r, c], idx) => {
        dummy.position.set((c - halfW) * spacing, 0.0, (r - halfH) * spacing);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      rootGroup.add(inst);
    }

    // 3D Festive Floating Ambient Beads in Background
    const festiveGroup = new THREE.Group();
    scene.add(festiveGroup);
    const theme = FESTIVE_THEMES[themeId];
    const floatBeads: Array<{ mesh: THREE.Mesh; baseY: number; speed: number; phase: number }> = [];
    const floatGeo = new THREE.TorusGeometry(0.42, 0.19, 12, 24);
    theme.accentHexes.forEach((hex, idx) => {
      for (let k = 0; k < 2; k++) {
        const fMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(hex),
          roughness: 0.35,
          transparent: true,
          opacity: 0.85,
        });
        const m = new THREE.Mesh(floatGeo, fMat);
        const angle = ((idx * 2 + k) / 8) * Math.PI * 2;
        const radius = Math.max(boardW, boardH) * 0.72 + k * 1.4;
        const baseY = 1.6 + (idx % 3) * 1.1;
        m.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
        m.rotation.set(idx * 0.5, k * 0.9, 0.4);
        festiveGroup.add(m);
        floatBeads.push({ mesh: m, baseY, speed: 1.1 + idx * 0.25, phase: angle });
      }
    });

    // Pointer Controls (Orbit or Raycast Paint/Erase)
    const canvas = renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.24;
    let tiltX = 0.08;

    const applyPaintAtEvent = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(plate, false);
      if (hits.length === 0) return;
      const localPt = rootGroup.worldToLocal(hits[0].point.clone());
      const col = Math.round(localPt.x / spacing + halfW);
      const row = Math.round(localPt.z / spacing + halfH);
      const curr = patternRef.current;
      if (row < 0 || row >= curr.height || col < 0 || col >= curr.width) return;

      const nextVal = toolModeRef.current === "erase" ? "" : activeColorRef.current;
      if (curr.grid[row][col] === nextVal) return;

      const nextGrid = curr.grid.map((r) => [...r]);
      nextGrid[row][col] = nextVal;
      onUpdatePattern({ ...curr, grid: nextGrid });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (toolModeRef.current === "paint" || toolModeRef.current === "erase") {
        applyPaintAtEvent(e);
        return;
      }
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - prevX) * 0.01;
      tiltX = Math.max(-0.4, Math.min(0.6, tiltX + (e.clientY - prevY) * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(360, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      rootGroup.rotation.y = rotY;
      rootGroup.rotation.x = tiltX;

      floatBeads.forEach((fb) => {
        fb.mesh.position.y = fb.baseY + Math.sin(t * fb.speed + fb.phase) * 0.45;
        fb.mesh.rotation.x += 0.006;
        fb.mesh.rotation.y += 0.008;
      });
      festiveGroup.rotation.y = t * 0.08;

      const zFactor = Math.max(0.65, Math.min(2.1, zoomRef.current));
      camera.position.set(0, (baseDist * 0.72) / zFactor, (baseDist * 0.78) / zFactor);
      camera.lookAt(0, 0, 0);

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      rendererRef.current = null;
      renderer?.dispose();
    };
  }, [pattern, themeId, meltMode, onUpdatePattern]);

  const activeSpec = BEAD_COLOR_MAP.get(activeColorId) || BEAD_COLORS[0];

  return (
    <section
      id="workbench-3d"
      className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6"
      aria-label="กระดานเม็ดบีด 3 มิติแบบโต้ตอบ"
    >
      <div className="candy-shadow overflow-hidden rounded-3xl border border-white bg-white/95 backdrop-blur-sm">
        {/* Top Workbench Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-950">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              Interactive Three.js 3D Pegboard Studio
            </div>
            <h2 className="mt-1 font-heading text-xl font-bold text-slate-900 sm:text-2xl">
              {pattern.name}
              <span className="ml-2 font-mono-code text-sm font-semibold text-slate-600 tabular-nums">
                ({pattern.width}×{pattern.height})
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switch: Orbit vs Paint vs Erase */}
            <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setToolMode("orbit")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  toolMode === "orbit" ? "bg-slate-900 text-white shadow-xs" : "text-slate-700"
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                หมุนดู 3D
              </button>
              <button
                type="button"
                onClick={() => setToolMode("paint")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  toolMode === "paint" ? "bg-pink-600 text-white shadow-xs" : "text-slate-700"
                }`}
              >
                <Paintbrush className="h-3.5 w-3.5" />
                วางบีด
              </button>
              <button
                type="button"
                onClick={() => setToolMode("erase")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  toolMode === "erase" ? "bg-rose-600 text-white shadow-xs" : "text-slate-700"
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                ลบจุด
              </button>
            </div>

            {/* Classic Pixel vs Flat Melt Preview */}
            <button
              type="button"
              onClick={() => setMeltMode((m) => (m === "pixel" ? "flat" : "pixel"))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition ${
                meltMode === "flat"
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              {meltMode === "flat" ? "โหมด: Flat Melt (รีดเรียบ)" : "โหมด: Classic Pixel (เห็นรู)"}
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-cyan-700"
            >
              <Camera className="h-3.5 w-3.5" />
              PNG
            </button>
          </div>
        </div>

        {/* 3D Canvas Viewport */}
        <div className="relative bg-gradient-to-br from-cyan-50/80 via-white to-pink-50/80">
          {webglUnavailable ? (
            <div className="flex flex-col items-center justify-center p-10">
              <p className="mb-4 text-xs font-semibold text-slate-700">
                แสดงผลโหมด 2D สำรอง (เบราว์เซอร์ปิด WebGL)
              </p>
              <div
                className="grid gap-1 rounded-2xl border border-slate-200 bg-white p-4"
                style={{ gridTemplateColumns: `repeat(${pattern.width}, minmax(0, 1fr))` }}
              >
                {pattern.grid.flatMap((row, r) =>
                  row.map((cell, c) => {
                    const spec = cell ? BEAD_COLOR_MAP.get(cell) : null;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => {
                          const nextGrid = pattern.grid.map((rw) => [...rw]);
                          nextGrid[r][c] = toolMode === "erase" ? "" : activeColorId;
                          onUpdatePattern({ ...pattern, grid: nextGrid });
                        }}
                        style={{ backgroundColor: spec ? spec.hex : "#E2E8F0" }}
                        className="h-4 w-4 rounded-full border border-slate-300"
                      />
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div
              ref={mountRef}
              className={`h-[390px] w-full sm:h-[470px] ${
                toolMode === "orbit" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair"
              }`}
            />
          )}

          {/* Floating Zoom & Preset Controls */}
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white/95 px-2.5 py-1.5 shadow-sm backdrop-blur-xs">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                aria-label="ซูมออก 3D"
                className="cursor-pointer rounded-lg p-1 text-slate-800 hover:bg-slate-100"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center font-mono-code text-xs font-bold text-slate-900 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
                aria-label="ซูมเข้า 3D"
                className="cursor-pointer rounded-lg p-1 text-slate-800 hover:bg-slate-100"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="รีเซ็ตมุมซูม 3D"
                className="cursor-pointer rounded-lg p-1 text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onUpdatePattern(DEFAULT_PATTERN)}
              className="cursor-pointer rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
            >
              รีเซ็ตลายเริ่มต้น
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdatePattern({
                  name: "กระดานว่างสร้างเอง",
                  width: pattern.width,
                  height: pattern.height,
                  grid: Array.from({ length: pattern.height }, () =>
                    Array.from({ length: pattern.width }, () => "")
                  ),
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-2xl border border-rose-200 bg-white/95 px-3 py-2 text-xs font-semibold text-rose-700 shadow-sm hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              ล้างถาด
            </button>
          </div>
        </div>

        {/* Bottom Color Swatch Bar */}
        <div className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-900">
              สีที่เลือกวาง:{" "}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-bold">
                <span
                  className="inline-block h-3 w-3 rounded-full border border-slate-400"
                  style={{ backgroundColor: activeSpec.hex }}
                />
                {activeSpec.nameTh} ({activeSpec.perlerCode} / {activeSpec.hamaCode})
              </span>
            </span>
            <span className="text-slate-600">
              เลือกสีด้านล่างแล้วสลับเป็นโหมด &quot;วางบีด&quot; เพื่อคลิกวางบนถาด 3D ได้ทันที
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {BEAD_COLORS.map((color) => {
              const selected = color.id === activeColorId;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => {
                    onSelectColor(color.id);
                    if (toolMode === "erase") setToolMode("paint");
                  }}
                  title={`${color.nameTh} (${color.perlerCode}/${color.hamaCode})`}
                  aria-label={`เลือกสี ${color.nameTh}`}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    selected
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-slate-400"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.perlerCode}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
