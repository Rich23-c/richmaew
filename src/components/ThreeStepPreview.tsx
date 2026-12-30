"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { StepVisualType } from "@/lib/types";

interface ThreeStepPreviewProps {
  visualType: StepVisualType;
  accentHex: string;
  zoomLevel?: number;
  interactive?: boolean;
  className?: string;
}

const HEART_7X7: string[][] = [
  ["", "#EC4899", "#EC4899", "", "#EC4899", "#EC4899", ""],
  ["#EC4899", "#F9A8D4", "#FFFFFF", "#EC4899", "#FDE047", "#FDE047", "#EC4899"],
  ["#EC4899", "#F9A8D4", "#FDE047", "#FDE047", "#34D399", "#06B6D4", "#EC4899"],
  ["#EC4899", "#FDE047", "#34D399", "#06B6D4", "#06B6D4", "#38BDF8", "#EC4899"],
  ["", "#EC4899", "#34D399", "#06B6D4", "#38BDF8", "#EC4899", ""],
  ["", "", "#EC4899", "#38BDF8", "#EC4899", "", ""],
  ["", "", "", "#EC4899", "", "", ""],
];

function createCuttingMatTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Rich OLFA-style deep teal craft cutting mat so pegboard, beads & parchment pop cleanly
    ctx.fillStyle = "#115E59";
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
    for (let i = 0; i < 420; i++) {
      ctx.fillRect((i * 89) % 512, (i * 173) % 512, 2, 2);
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 484);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createParchmentTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFFDF6";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.04)" : "rgba(148, 163, 184, 0.05)";
      ctx.fillRect(x, y, 7, 1.2);
    }
    ctx.strokeStyle = "rgba(244, 114, 182, 0.32)";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, 244, 244);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPatternGuideTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 308);

    // Mini header
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(22, 22, 212, 34);
    ctx.fillStyle = "#FDE047";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("HEART • 7x7", 36, 45);

    // Pixel heart preview grid on guide card
    const cell = 24;
    const ox = 44;
    const oy = 76;
    HEART_7X7.forEach((row, r) => {
      row.forEach((hex, col) => {
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 1;
        ctx.strokeRect(ox + col * cell, oy + r * cell, cell, cell);
        if (hex) {
          ctx.fillStyle = hex;
          ctx.beginPath();
          ctx.arc(ox + col * cell + cell / 2, oy + r * cell + cell / 2, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(ox + col * cell + cell / 2, oy + r * cell + cell / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    });

    // Color swatch footer
    ["#EC4899", "#FDE047", "#34D399", "#06B6D4"].forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(46 + idx * 52, 276, 13, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookCoverTexture(baseHex: string, accentHex: string, title: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Linen weave texture
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    for (let y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 256, 1);
    }

    // Gold/Coral framed cover emblem
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 208, 208);
    ctx.fillStyle = accentHex;
    ctx.fillRect(46, 72, 164, 52);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, 128, 105);

    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("DESIGN & CRAFT ARCHIVE", 128, 160);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookPagesTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FEF9EE";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 2; y < 128; y += 5) {
      ctx.fillStyle = y % 10 === 2 ? "rgba(180, 160, 130, 0.34)" : "rgba(217, 198, 165, 0.2)";
      ctx.fillRect(0, y, 128, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHeatGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, "rgba(249, 115, 22, 0.45)");
    grad.addColorStop(0.45, "rgba(251, 146, 60, 0.24)");
    grad.addColorStop(0.78, "rgba(253, 186, 116, 0.08)");
    grad.addColorStop(1, "rgba(253, 186, 116, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRealisticBeadGeo(fused = false): THREE.LatheGeometry {
  const outer = fused ? 0.23 : 0.195;
  const inner = fused ? 0.025 : 0.078;
  const h = fused ? 0.165 : 0.23;
  const r = fused ? 0.038 : 0.028;

  const pts = [
    new THREE.Vector2(inner, 0),
    new THREE.Vector2(outer - r, 0),
    new THREE.Vector2(outer, r),
    new THREE.Vector2(outer, h - r),
    new THREE.Vector2(outer - r, h),
    new THREE.Vector2(inner + 0.012, h),
    new THREE.Vector2(inner, h - 0.018),
    new THREE.Vector2(inner, 0),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

function buildPegboardAssembly(
  boardSize: number,
  gridN: number,
  spacing: number
): { group: THREE.Group; pins: THREE.InstancedMesh } {
  const g = new THREE.Group();
  const hs = boardSize / 2;
  const rad = 0.2;
  const shape = new THREE.Shape();
  shape.moveTo(-hs + rad, -hs);
  shape.lineTo(hs - rad, -hs);
  shape.quadraticCurveTo(hs, -hs, hs, -hs + rad);
  shape.lineTo(hs, hs - rad);
  shape.quadraticCurveTo(hs, hs, hs - rad, hs);
  shape.lineTo(-hs + rad, hs);
  shape.quadraticCurveTo(-hs, hs, -hs, hs - rad);
  shape.lineTo(-hs, -hs + rad);
  shape.quadraticCurveTo(-hs, -hs, -hs + rad, -hs);

  const plateGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  plateGeo.rotateX(-Math.PI / 2);

  const plateMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.15,
    metalness: 0.02,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = -0.11;
  plate.castShadow = true;
  plate.receiveShadow = true;
  g.add(plate);

  // Interlocking side tabs like authentic clear Perler pegboards
  const tabGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.11, 16);
  [-hs * 0.45, hs * 0.45].forEach((offset) => {
    const rightTab = new THREE.Mesh(tabGeo, plateMat);
    rightTab.position.set(hs + 0.06, -0.055, offset);
    rightTab.castShadow = true;
    const bottomTab = new THREE.Mesh(tabGeo, plateMat);
    bottomTab.position.set(offset, -0.055, hs + 0.06);
    bottomTab.castShadow = true;
    g.add(rightTab, bottomTab);
  });

  // 49 precision molded pins
  const pinGeo = new THREE.CylinderGeometry(0.036, 0.052, 0.22, 12);
  const pinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    clearcoat: 0.55,
  });
  const pins = new THREE.InstancedMesh(pinGeo, pinMat, gridN * gridN);
  const dummy = new THREE.Object3D();
  const half = (gridN - 1) / 2;
  let pi = 0;
  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      dummy.position.set((c - half) * spacing, 0.1, (r - half) * spacing);
      dummy.updateMatrix();
      pins.setMatrixAt(pi++, dummy.matrix);
    }
  }
  pins.instanceMatrix.needsUpdate = true;
  pins.castShadow = true;
  g.add(pins);

  return { group: g, pins };
}

function buildPrecisionTweezers(pinchingBead = false): THREE.Group {
  const g = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    metalness: 0.92,
    roughness: 0.2,
  });
  const grooveMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.82,
    roughness: 0.34,
  });

  // Build one precision-stamped flat stainless steel blade (tapered in Z width & X thickness)
  const makeBlade = (sign: number) => {
    const bladeGeo = new THREE.BoxGeometry(1, 1, 1, 1, 28, 1);
    const pos = bladeGeo.attributes.position;
    const length = 1.66;

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i); // -0.5 .. +0.5 (blade thickness)
      const ly = pos.getY(i); // -0.5 .. +0.5 (normalized along length: -0.5 = tip, +0.5 = welded tail)
      const lz = pos.getZ(i); // -0.5 .. +0.5 (blade width)

      const t = ly + 0.5; // 0 = fine needle tip (y=0), 1 = welded flat tail (y=1.66)
      const y = t * length;

      // Blade width along Z: needle-sharp at tip (0.015), widest across grip (0.135), sleek rounded heel (0.095)
      let widthZ: number;
      if (t < 0.36) {
        const u = t / 0.36;
        widthZ = 0.014 + Math.pow(u, 0.82) * 0.12;
      } else if (t < 0.84) {
        const u = (t - 0.36) / 0.48;
        widthZ = 0.134 - u * 0.022;
      } else {
        const u = (t - 0.84) / 0.16;
        widthZ = 0.112 - Math.pow(u, 1.5) * 0.032;
      }

      // Blade thickness along X: razor-thin at tip (0.008), sturdy flat spring steel along shank (0.018)
      const thickX = 0.008 + Math.min(1, t / 0.3) * 0.011;

      // Centerline offset along X: spot-welded flush at tail (t >= 0.80), sleek narrow V separation toward tips
      let centerX: number;
      if (t >= 0.82) {
        centerX = sign * (thickX * 0.5);
      } else {
        const u = (0.82 - t) / 0.82; // 0 at weld seam -> 1 at needle tip
        if (pinchingBead) {
          // Slight ergonomic bow then clamping cleanly onto bead outer rim (±0.175)
          centerX = sign * (0.01 + Math.pow(u, 0.9) * 0.165);
        } else {
          // Authentic resting narrow V-gap (sleek, never bulging like a wishbone)
          centerX = sign * (0.01 + Math.pow(u, 1.05) * 0.068);
        }
      }

      // Subtle craft bent-tip forward curve (ESD-15 precision craft angle near y=0)
      const tipCurveZ = t < 0.18 ? Math.pow((0.18 - t) / 0.18, 1.7) * 0.065 : 0;

      const x = centerX + lx * thickX;
      const z = lz * widthZ + tipCurveZ;
      pos.setXYZ(i, x, y, z);
    }

    bladeGeo.computeVertexNormals();
    const mesh = new THREE.Mesh(bladeGeo, steelMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  g.add(makeBlade(-1), makeBlade(1));

  // Subtle welded tail bridge cap (flush flat stainless heel — zero bulky sphere!)
  const heelCap = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.04, 0.08), steelMat);
  heelCap.position.set(0, 1.65, 0);
  heelCap.castShadow = true;
  g.add(heelCap);

  // Precision machined anti-slip grip serrations on both outer flat flanks
  for (let k = 0; k < 7; k++) {
    const ry = 0.72 + k * 0.052;
    const t = ry / 1.66;
    const u = Math.max(0, (0.82 - t) / 0.82);
    const offsetX = pinchingBead
      ? 0.01 + Math.pow(u, 0.9) * 0.165 + 0.011
      : 0.01 + Math.pow(u, 1.05) * 0.068 + 0.011;

    [-1, 1].forEach((sign) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.014, 0.105), grooveMat);
      rib.position.set(sign * offsetX, ry, 0);
      g.add(rib);
    });
  }

  return g;
}

function buildOrganizerBox(beadGeo: THREE.LatheGeometry): THREE.Group {
  const box = new THREE.Group();
  const trayMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.86,
  });

  const W = 2.0;
  const D = 1.4;
  const H = 0.28;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, D), trayMat);
  base.castShadow = true;
  base.receiveShadow = true;
  box.add(base);

  const walls: Array<[number, number, number, number, number]> = [
    [W, H, 0.05, 0, -D / 2 + 0.025],
    [W, H, 0.05, 0, D / 2 - 0.025],
    [0.05, H, D, -W / 2 + 0.025, 0],
    [0.05, H, D, W / 2 - 0.025, 0],
    [0.04, H * 0.88, D - 0.08, 0, 0],
    [W - 0.08, H * 0.88, 0.04, 0, 0],
  ];
  walls.forEach(([w, h, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trayMat);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    box.add(m);
  });

  // Two teal front snap-latches
  const latchMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28 });
  [-0.55, 0.55].forEach((lx) => {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.06), latchMat);
    latch.position.set(lx, 0.2, D / 2 + 0.015);
    box.add(latch);
  });

  // Hinged Open Lid tilted back cleanly at 72 deg
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, H, -D / 2 + 0.02);
  lidPivot.rotation.x = -1.25;
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.03, D),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      transparent: true,
      opacity: 0.44,
      clearcoat: 1.0,
    })
  );
  lid.position.set(0, 0, D / 2);
  lidPivot.add(lid);
  box.add(lidPivot);

  // Rich glossy bead pile in all 4 compartments
  const compColors = ["#FDE047", "#EC4899", "#06B6D4", "#34D399"];
  const centers: Array<[number, number]> = [
    [-0.47, -0.33],
    [0.47, -0.33],
    [-0.47, 0.33],
    [0.47, 0.33],
  ];
  compColors.forEach((hex, ci) => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      roughness: 0.24,
      clearcoat: 0.45,
    });
    const [cx, cz] = centers[ci];
    for (let k = 0; k < 8; k++) {
      const b = new THREE.Mesh(beadGeo, mat);
      b.scale.setScalar(0.64);
      b.position.set(
        cx + ((k % 4) - 1.5) * 0.17,
        0.07 + Math.floor(k / 4) * 0.075,
        cz + ((k % 2) - 0.5) * 0.18
      );
      b.rotation.set((k % 2) * 0.48, k * 0.85, (k % 3) * 0.42);
      b.castShadow = true;
      box.add(b);
    }
  });

  return box;
}

function buildCraftIron(): THREE.Group {
  const iron = new THREE.Group();

  // 2D teardrop footprint: +Y is pointed nose, -Y is rounded rear heel.
  // Rotating X(-90 deg) then Y(180 deg) maps +Y -> +Z (front nose), -Y -> -Z (rear heel), extrusion +Z -> +Y (up).
  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, 0.92);
  soleShape.bezierCurveTo(0.46, 0.44, 0.56, -0.34, 0.42, -0.74);
  soleShape.quadraticCurveTo(0, -0.84, -0.42, -0.74);
  soleShape.bezierCurveTo(-0.56, -0.34, -0.46, 0.44, 0, 0.92);

  // 1. Brushed stainless/ceramic soleplate (pointed nose at +Z)
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.014,
    bevelSegments: 2,
  });
  soleGeo.rotateX(-Math.PI / 2);
  soleGeo.rotateY(Math.PI);
  const sole = new THREE.Mesh(
    soleGeo,
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 })
  );
  sole.position.y = 0.014;
  sole.castShadow = true;
  iron.add(sole);

  // 2. Dark thermal isolation gasket seam between soleplate & coral skirt
  const gasketGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.01,
    bevelSegments: 1,
  });
  gasketGeo.rotateX(-Math.PI / 2);
  gasketGeo.rotateY(Math.PI);
  const gasket = new THREE.Mesh(
    gasketGeo,
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
  );
  gasket.scale.set(0.95, 1, 0.95);
  gasket.position.y = 0.072;
  iron.add(gasket);

  // 3. Sculpted Coral-Orange sloped lower housing
  const skirtGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.36,
    steps: 6,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 3,
  });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.rotateY(Math.PI);
  const skirtPos = skirtGeo.attributes.position;
  for (let i = 0; i < skirtPos.count; i++) {
    const px = skirtPos.getX(i);
    const py = skirtPos.getY(i);
    const pz = skirtPos.getZ(i);
    const tNose = Math.max(0, Math.min(1, (pz + 0.84) / 1.76));
    if (py > 0.02) {
      const slopeScale = 0.24 + 0.76 * Math.pow(1 - tNose, 0.85);
      const ySculpt = py * slopeScale;
      const topTaper = 1 - 0.28 * Math.min(1, py / 0.38);
      skirtPos.setXYZ(i, px * topTaper, ySculpt, pz * (1 - 0.04 * Math.min(1, py / 0.38)));
    }
  }
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(
    skirtGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.22, clearcoat: 0.72 })
  );
  skirt.scale.set(0.93, 1, 0.93);
  skirt.position.y = 0.1;
  skirt.castShadow = true;
  iron.add(skirt);

  // 4. Pearl-white upper saddle cowl
  const cowlGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.2,
    steps: 4,
    bevelEnabled: true,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    bevelSegments: 2,
  });
  cowlGeo.rotateX(-Math.PI / 2);
  cowlGeo.rotateY(Math.PI);
  const cowlPos = cowlGeo.attributes.position;
  for (let i = 0; i < cowlPos.count; i++) {
    const px = cowlPos.getX(i);
    const py = cowlPos.getY(i);
    const pz = cowlPos.getZ(i);
    const tNose = Math.max(0, Math.min(1, (pz + 0.84) / 1.76));
    if (py > 0.01) {
      const slopeScale = 0.25 + 0.75 * Math.pow(1 - tNose, 0.85);
      cowlPos.setXYZ(i, px * (1 - 0.3 * (py / 0.22)), py * slopeScale, pz);
    }
  }
  cowlGeo.computeVertexNormals();
  const cowl = new THREE.Mesh(
    cowlGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.16, clearcoat: 0.78 })
  );
  cowl.scale.set(0.76, 1, 0.76);
  cowl.position.set(0, 0.21, -0.05);
  cowl.castShadow = true;
  iron.add(cowl);

  // 5. Recessed Rotary Temperature Dial + glowing amber indicator LED
  const dialGroup = new THREE.Group();
  const dialBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.125, 0.055, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.2 })
  );
  dialGroup.add(dialBody);
  const dialRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.118, 0.012, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.2 })
  );
  dialRing.rotation.x = Math.PI / 2;
  dialRing.position.y = 0.018;
  dialGroup.add(dialRing);
  dialGroup.position.set(0, 0.335, -0.14);
  dialGroup.rotation.x = 0.2;
  iron.add(dialGroup);

  const ledPill = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.055, 6, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf97316,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    })
  );
  ledPill.rotation.x = Math.PI / 2;
  ledPill.position.set(0, 0.245, 0.28);
  iron.add(ledPill);

  // 6. Ergonomic Swept Handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.27, 0.22),
    new THREE.Vector3(0, 0.56, 0.06),
    new THREE.Vector3(0, 0.64, -0.26),
    new THREE.Vector3(0, 0.58, -0.58),
    new THREE.Vector3(0, 0.36, -0.66),
  ]);
  const handle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 30, 0.072, 16, false),
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.16, clearcoat: 0.8 })
  );
  handle.castShadow = true;
  iron.add(handle);

  const gripCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.56, 0.06),
    new THREE.Vector3(0, 0.645, -0.24),
    new THREE.Vector3(0, 0.59, -0.54),
  ]);
  const grip = new THREE.Mesh(
    new THREE.TubeGeometry(gripCurve, 20, 0.078, 16, false),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
  );
  grip.castShadow = true;
  iron.add(grip);

  // 7. Rear strain-relief flex boot + power cord strictly exiting the BACK heel (-Z)
  const boot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.052, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  boot.rotation.x = Math.PI / 2 - 0.35;
  boot.position.set(0, 0.28, -0.78);
  iron.add(boot);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.31, -0.84),
    new THREE.Vector3(-0.18, 0.32, -1.16),
    new THREE.Vector3(-0.48, 0.15, -1.48),
  ]);
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 20, 0.026, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
  );
  cord.castShadow = true;
  iron.add(cord);

  return iron;
}

function buildStackedCraftBooks(extraTextures: THREE.Texture[]): THREE.Group {
  const stack = new THREE.Group();
  const pageTex = createBookPagesTexture();
  extraTextures.push(pageTex);
  const pageMat = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.85 });

  const makeBook = (
    w: number,
    h: number,
    d: number,
    coverBase: string,
    coverAccent: string,
    title: string,
    ribbonHex: number
  ) => {
    const b = new THREE.Group();
    const coverTex = createBookCoverTexture(coverBase, coverAccent, title);
    extraTextures.push(coverTex);

    const coverMat = new THREE.MeshPhysicalMaterial({
      map: coverTex,
      roughness: 0.44,
      clearcoat: 0.25,
    });
    const spineMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(coverBase),
      roughness: 0.44,
      clearcoat: 0.25,
    });

    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), coverMat);
    top.position.y = h - 0.03;
    top.castShadow = true;
    top.receiveShadow = true;

    const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), spineMat);
    bot.position.y = 0.03;
    bot.castShadow = true;

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, d, 18), spineMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.set(-w / 2 + 0.02, h / 2, 0);
    spine.castShadow = true;

    // Gold decorative spine bands
    [-d * 0.34, d * 0.34].forEach((bz) => {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(h / 2 + 0.004, 0.012, 8, 18, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.22 })
      );
      band.rotation.set(0, Math.PI / 2, Math.PI / 2);
      band.position.set(-w / 2 + 0.02, h / 2, bz);
      b.add(band);
    });

    const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, h - 0.12, d - 0.14), pageMat);
    pages.position.set(0.03, h / 2, 0);
    pages.castShadow = true;

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.018, 0.48),
      new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.5 })
    );
    ribbon.position.set(w * 0.2, 0.07, d / 2 + 0.16);

    b.add(top, bot, spine, pages, ribbon);
    return b;
  };

  const bottomBook = makeBook(3.15, 0.52, 2.35, "#0369A1", "#38BDF8", "CRAFT PRESS", 0xf43f5e);
  const topBook = makeBook(2.35, 0.36, 1.8, "#D97706", "#FDE047", "PIXEL ART", 0x10b981);
  topBook.position.set(0.1, 0.52, 0.04);
  topBook.rotation.y = 0.16;

  stack.add(bottomBook, topBook);
  return stack;
}

function buildKeychainHardware(): THREE.Group {
  const kc = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.12,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.92,
    roughness: 0.15,
  });

  // 1. Small jump ring threading cleanly through the bead lobe
  const jumpRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 10, 20), chromeMat);
  jumpRing.position.set(0, 0.02, -0.02);
  jumpRing.rotation.y = Math.PI / 2;

  // 2. Compact interlocking chain links + clasp + split-ring
  const link1 = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 18), goldMat);
  link1.position.set(0, 0.02, -0.14);
  link1.rotation.x = Math.PI / 2;

  const link2 = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 18), chromeMat);
  link2.position.set(0, 0.02, -0.25);
  link2.rotation.y = Math.PI / 2;

  const claspBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.11, 6, 12), chromeMat);
  claspBody.rotation.x = Math.PI / 2;
  claspBody.position.set(0, 0.02, -0.38);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 14, 32), chromeMat);
  ring.position.set(0, 0.02, -0.64);
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = true;

  kc.add(jumpRing, link1, link2, claspBody, ring);
  return kc;
}

interface BuiltStepScene {
  group: THREE.Group;
  updateAt: (t: number) => void;
  textures: THREE.Texture[];
  baseDist: number;
}

function buildStepScene(
  visualType: StepVisualType,
  matTex: THREE.CanvasTexture
): BuiltStepScene {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];

  // Craft Cutting Mat Desk Base
  const cuttingMat = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.06, 5.2),
    new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.72 })
  );
  cuttingMat.position.y = -0.19;
  cuttingMat.receiveShadow = true;
  cuttingMat.castShadow = true;
  group.add(cuttingMat);

  // Pegboard Assembly
  const gridN = 7;
  const spacing = 0.44;
  const half = (gridN - 1) / 2;
  const boardSize = visualType === "prep" ? 3.15 : 3.55;
  const { group: pegboard } = buildPegboardAssembly(boardSize, gridN, spacing);
  pegboard.position.y = -0.05;
  group.add(pegboard);

  const isFused = visualType === "iron" || visualType === "flip" || visualType === "finish";
  const beadGeo = createRealisticBeadGeo(isFused);
  const patternGroup = new THREE.Group();
  group.add(patternGroup);

  let animatedTweezers: THREE.Group | null = null;
  let parchmentSheet: THREE.Mesh | null = null;
  let ironGroup: THREE.Group | null = null;
  let heatHalo: THREE.Mesh | null = null;
  let booksGroup: THREE.Group | null = null;

  if (visualType === "prep") {
    // Rich overhead flatlay: Pegboard front-left, Parchment roll + kraft core back-left,
    // 4-slot organizer top-right, pattern guide + stainless tweezers bottom-right
    pegboard.position.set(-1.18, -0.05, 0.52);
    pegboard.rotation.y = 0.06;

    const organizer = buildOrganizerBox(beadGeo);
    organizer.position.set(1.58, -0.14, -0.92);
    organizer.rotation.y = -0.22;
    group.add(organizer);

    const guideTex = createPatternGuideTexture();
    textures.push(guideTex);
    const guideCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.025, 1.48),
      new THREE.MeshStandardMaterial({ map: guideTex, roughness: 0.55 })
    );
    guideCard.position.set(1.22, -0.145, 1.28);
    guideCard.rotation.y = 0.14;
    guideCard.castShadow = true;
    guideCard.receiveShadow = true;
    group.add(guideCard);

    const tweezers = buildPrecisionTweezers(false);
    tweezers.position.set(2.48, -0.086, 0.42);
    tweezers.rotation.set(Math.PI / 2, 0, 0.22);
    group.add(tweezers);

    const parchmentTex = createParchmentTexture();
    textures.push(parchmentTex);
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 2.25, 24),
      new THREE.MeshStandardMaterial({ map: parchmentTex, roughness: 0.55 })
    );
    roll.rotation.z = Math.PI / 2;
    roll.rotation.y = 0.12;
    roll.position.set(-1.18, 0.06, -1.72);
    roll.castShadow = true;
    group.add(roll);

    const kraftCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 2.52, 16),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
    );
    kraftCore.rotation.z = Math.PI / 2;
    kraftCore.rotation.y = 0.12;
    kraftCore.position.set(-1.18, 0.06, -1.72);
    kraftCore.castShadow = true;
    group.add(kraftCore);
  } else {
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        const hex = HEART_7X7[r][c];
        if (!hex) continue;
        if (visualType === "place" && r <= 1 && c >= 4) continue;

        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(hex),
          roughness: isFused ? 0.16 : 0.28,
          metalness: 0.02,
          clearcoat: isFused ? 0.72 : 0.3,
        });
        const b = new THREE.Mesh(beadGeo, mat);
        b.position.set((c - half) * spacing, isFused ? 0.0 : -0.032, (r - half) * spacing);
        b.castShadow = true;
        b.receiveShadow = true;
        patternGroup.add(b);
      }
    }
  }

  if (visualType === "place") {
    animatedTweezers = buildPrecisionTweezers(true);
    const heldBead = new THREE.Mesh(
      beadGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xec4899, roughness: 0.26, clearcoat: 0.35 })
    );
    heldBead.position.set(0, -0.07, 0.065);
    heldBead.castShadow = true;
    animatedTweezers.add(heldBead);
    animatedTweezers.position.set((5 - half) * spacing, 0.45, (1 - half) * spacing);
    animatedTweezers.rotation.z = -0.2;
    group.add(animatedTweezers);

    // Loose spare beads beside pegboard for craft realism
    const spares: Array<[number, number, string, number]> = [
      [2.28, 0.65, "#FDE047", 0.4],
      [2.48, 0.92, "#06B6D4", 1.1],
      [2.16, 1.18, "#EC4899", 0.1],
      [2.56, 1.38, "#34D399", 0.8],
    ];
    spares.forEach(([sx, sz, hex, rx]) => {
      const sb = new THREE.Mesh(
        beadGeo,
        new THREE.MeshPhysicalMaterial({ color: new THREE.Color(hex), roughness: 0.26, clearcoat: 0.35 })
      );
      sb.position.set(sx, -0.1, sz);
      sb.rotation.set(rx, sx, 0.2);
      sb.castShadow = true;
      group.add(sb);
    });
  }

  if (visualType === "paper" || visualType === "iron") {
    const parchmentTex = createParchmentTexture();
    textures.push(parchmentTex);
    const sheetGeo = new THREE.PlaneGeometry(4.35, 4.35, 16, 16);
    sheetGeo.rotateX(-Math.PI / 2);
    const posAttr = sheetGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const pz = posAttr.getZ(i);
      const edgeDist = Math.max(Math.abs(px), Math.abs(pz)) / 2.15;
      if (edgeDist > 0.72) {
        posAttr.setY(i, Math.pow(edgeDist - 0.72, 2) * 0.34);
      }
    }
    sheetGeo.computeVertexNormals();

    parchmentSheet = new THREE.Mesh(
      sheetGeo,
      new THREE.MeshPhysicalMaterial({
        map: parchmentTex,
        roughness: 0.6,
        transparent: true,
        opacity: visualType === "paper" ? 0.64 : 0.74,
        side: THREE.DoubleSide,
      })
    );
    parchmentSheet.position.y = visualType === "paper" ? 0.36 : 0.21;
    group.add(parchmentSheet);

    // Masking tape strips securing corners of the parchment paper
    if (visualType === "paper") {
      const tapeMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        roughness: 0.65,
        transparent: true,
        opacity: 0.92,
      });
      [
        [-1.65, -1.65, -0.78],
        [1.65, 1.65, -0.78],
      ].forEach(([tx, tz, ry]) => {
        const tape = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.28), tapeMat);
        tape.position.set(tx, 0.39, tz);
        tape.rotation.y = ry;
        tape.castShadow = true;
        group.add(tape);
      });
    }
  }

  if (visualType === "iron") {
    ironGroup = buildCraftIron();
    ironGroup.position.set(0, 0.23, 0);
    ironGroup.rotation.y = 0.62;
    group.add(ironGroup);

    const heatTex = createHeatGlowTexture();
    textures.push(heatTex);
    const haloGeo = new THREE.CircleGeometry(1.12, 32);
    haloGeo.rotateX(-Math.PI / 2);
    heatHalo = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({
        map: heatTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    heatHalo.position.y = 0.215;
    group.add(heatHalo);
  }

  if (visualType === "flip") {
    // Shift fused heart & parchment slightly forward-right so it visibly peeks under the book stack!
    patternGroup.position.set(0.32, 0, 0.28);

    const parchmentTex = createParchmentTexture();
    textures.push(parchmentTex);
    const paperUnder = new THREE.Mesh(
      new THREE.BoxGeometry(4.15, 0.02, 4.15),
      new THREE.MeshStandardMaterial({ map: parchmentTex, transparent: true, opacity: 0.82 })
    );
    paperUnder.position.set(0.18, 0.18, 0.16);
    group.add(paperUnder);

    booksGroup = buildStackedCraftBooks(textures);
    booksGroup.position.set(-0.28, 0.21, -0.2);
    booksGroup.rotation.y = 0.1;
    group.add(booksGroup);
  }

  if (visualType === "finish") {
    pegboard.position.set(-0.28, -0.05, 0.32);
    const keychain = buildKeychainHardware();
    // Attach jump ring cleanly to the right heart lobe bead (r=0, c=4)
    keychain.position.set((4.5 - half) * spacing, 0.08, (0 - half) * spacing - 0.18);
    keychain.rotation.y = -0.3;
    patternGroup.add(keychain);
    patternGroup.position.set(0.08, 0.62, 0.18);
    patternGroup.rotation.set(0.55, 0.14, 0);
  }

  const updateAt = (t: number) => {
    if (animatedTweezers) {
      animatedTweezers.position.y = 0.34 + Math.abs(Math.sin(t * 2.0)) * 0.32;
    }
    if (parchmentSheet && visualType === "paper") {
      parchmentSheet.position.y = 0.34 + Math.sin(t * 1.9) * 0.07;
    }
    if (ironGroup && heatHalo) {
      const ix = Math.cos(t * 1.65) * 0.3;
      const iz = Math.sin(t * 1.65) * 0.3;
      ironGroup.position.set(ix, 0.23, iz);
      ironGroup.rotation.y = 0.62 + Math.sin(t * 0.9) * 0.16;
      heatHalo.position.set(ix, 0.215, iz);
      const hs = 1 + Math.sin(t * 4.2) * 0.06;
      heatHalo.scale.set(hs, 1, hs);
    }
    if (booksGroup) {
      booksGroup.position.y = 0.2 + Math.abs(Math.sin(t * 1.35)) * 0.08;
    }
    if (visualType === "finish") {
      patternGroup.position.y = 0.62 + Math.sin(t * 1.9) * 0.07;
    }
  };

  return {
    group,
    updateAt,
    textures,
    baseDist: visualType === "prep" ? 7.35 : 6.45,
  };
}

function disposeObjectSubtree(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

const STEP_SNAPSHOT_CACHE: Partial<Record<StepVisualType, string>> = {};

/**
 * Renders high-craft 3D studio snapshots for all 6 steps using a single shared
 * offscreen WebGLRenderer + RoomEnvironment, then cleans up GPU resources immediately.
 */
export function renderAllStepSnapshots(
  steps: ReadonlyArray<{ visualType: StepVisualType; accentHex: string }>,
  width = 580,
  height = 350
): Partial<Record<StepVisualType, string>> {
  if (typeof window === "undefined") return {};
  if (steps.every((s) => Boolean(STEP_SNAPSHOT_CACHE[s.visualType]))) {
    return { ...STEP_SNAPSHOT_CACHE };
  }

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
  } catch {
    return {};
  }

  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  const matTex = createCuttingMatTexture();

  const out: Partial<Record<StepVisualType, string>> = { ...STEP_SNAPSHOT_CACHE };

  for (const step of steps) {
    if (out[step.visualType]) continue;

    const scene = new THREE.Scene();
    scene.environment = envRT.texture;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.56));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.38);
    keyLight.position.set(4.5, 9, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(step.accentHex), 0.48);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const built = buildStepScene(step.visualType, matTex);
    built.group.rotation.set(0.05, 0.48, 0);
    built.updateAt(step.visualType === "iron" ? 0.45 : 0.25);
    scene.add(built.group);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const isFinish = step.visualType === "finish";
    camera.position.set(0, isFinish ? 4.35 : 3.8, built.baseDist * (isFinish ? 1.15 : 0.88));
    camera.lookAt(0, isFinish ? 0.42 : 0.18, 0);

    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    out[step.visualType] = dataUrl;
    STEP_SNAPSHOT_CACHE[step.visualType] = dataUrl;

    built.textures.forEach((tex) => tex.dispose());
    disposeObjectSubtree(built.group);
  }

  matTex.dispose();
  envRT.dispose();
  roomEnv.dispose();
  pmrem.dispose();
  renderer.dispose();
  renderer.getContext().getExtension("WEBGL_lose_context")?.loseContext();
  return out;
}

export default function ThreeStepPreview({
  visualType,
  accentHex,
  zoomLevel = 1,
  interactive = false,
  className = "",
}: ThreeStepPreviewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(zoomLevel);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = Math.max(240, container.clientWidth || 380);
    const height = Math.max(240, container.clientHeight || 380);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.56));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.38);
    keyLight.position.set(4.5, 9, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 0.48);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const matTex = createCuttingMatTexture();
    const built = buildStepScene(visualType, matTex);
    scene.add(built.group);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 4.3, built.baseDist);
    camera.lookAt(0, 0.2, 0);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.42;
    let rotX = 0.12;

    const canvas = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !interactive) return;
      rotY += (e.clientX - prevX) * 0.012;
      rotX = Math.max(-0.4, Math.min(0.85, rotX + (e.clientY - prevY) * 0.01));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    if (interactive) {
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    }

    const MAX_DIM = 1600;
    const ro = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = Math.min(MAX_DIM, Math.max(240, container.clientWidth));
      const h = Math.min(MAX_DIM, Math.max(240, container.clientHeight));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let isHidden = document.hidden;
    let contextLost = false;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (isHidden || contextLost) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      const t = reducedMotion ? 0 : clock.getElapsedTime();
      if (!isDragging && !reducedMotion) {
        rotY += 0.003;
      }
      built.group.rotation.y = rotY;
      built.group.rotation.x = rotX * 0.35;
      built.updateAt(t);

      const zDist = built.baseDist / Math.max(0.65, Math.min(2.0, zoomRef.current));
      camera.position.set(0, 4.3 / Math.max(0.7, zoomRef.current * 0.9), zDist);
      camera.lookAt(0, 0.2, 0);

      renderer?.render(scene, camera);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!isHidden && !contextLost && !rafId) {
        animate();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    canvas.addEventListener("webglcontextlost", onContextLost);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);
    if (!isHidden) animate();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      if (interactive) {
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
      }
      matTex.dispose();
      built.textures.forEach((tex) => tex.dispose());
      disposeObjectSubtree(built.group);
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer?.forceContextLoss();
      renderer?.dispose();
    };
  }, [visualType, accentHex, interactive]);

  return (
    <div
      ref={mountRef}
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
    />
  );
}
