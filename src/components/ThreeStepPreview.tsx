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
    // Rich OLFA-style deep teal craft cutting mat so white pegboard, beads & parchment pop clearly
    ctx.fillStyle = "#115E59";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle matte grain
    ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
    for (let i = 0; i < 400; i++) {
      ctx.fillRect((i * 89) % 512, (i * 173) % 512, 2, 2);
    }

    // Fine 32px sub-grid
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

    // Major 128px grid lines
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

    // Outer ruler border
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
    ctx.fillStyle = "#FFFDF5";
    ctx.fillRect(0, 0, 256, 256);
    // Subtle fibrous wax paper grain
    for (let i = 0; i < 600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.04)" : "rgba(148, 163, 184, 0.05)";
      ctx.fillRect(x, y, 6, 1.2);
    }
    ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, 244, 244);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRealisticBeadGeo(fused = false): THREE.LatheGeometry {
  const outer = fused ? 0.228 : 0.195;
  const inner = fused ? 0.028 : 0.078;
  const h = fused ? 0.165 : 0.23;
  const r = fused ? 0.036 : 0.028;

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
  const rad = 0.22;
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
    roughness: 0.16,
    metalness: 0.02,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = -0.11;
  plate.castShadow = true;
  plate.receiveShadow = true;
  g.add(plate);

  // Subtle translucent peg pins (49 pins)
  const pinGeo = new THREE.CylinderGeometry(0.036, 0.052, 0.22, 12);
  const pinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    clearcoat: 0.5,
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

function buildPrecisionTweezers(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.94,
    roughness: 0.18,
  });

  const makeArm = (sign: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.38, 0),
      new THREE.Vector3(sign * 0.095, 0.92, 0),
      new THREE.Vector3(sign * 0.08, 0.42, 0),
      new THREE.Vector3(sign * 0.02, 0.0, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, 22, 0.028, 10, false);
    const mesh = new THREE.Mesh(geo, steelMat);
    mesh.castShadow = true;
    return mesh;
  };

  // Ribbed grip sleeve
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.22, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
  );
  grip.position.y = 1.28;
  grip.castShadow = true;

  g.add(makeArm(-1), makeArm(1), grip);
  return g;
}

function buildOrganizerBox(beadGeo: THREE.LatheGeometry): THREE.Group {
  const box = new THREE.Group();
  const trayMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.85,
  });

  const W = 1.95;
  const D = 1.35;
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

  // Hinged Open Lid tilted back at 72°
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, H, -D / 2 + 0.02);
  lidPivot.rotation.x = -1.25;
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.03, D),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
    })
  );
  lid.position.set(0, 0, D / 2);
  lidPivot.add(lid);
  box.add(lidPivot);

  // Fill compartments cleanly with miniature beads
  const compColors = ["#FDE047", "#EC4899", "#06B6D4", "#34D399"];
  const centers: Array<[number, number]> = [
    [-0.46, -0.32],
    [0.46, -0.32],
    [-0.46, 0.32],
    [0.46, 0.32],
  ];
  compColors.forEach((hex, ci) => {
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.25 });
    const [cx, cz] = centers[ci];
    for (let k = 0; k < 6; k++) {
      const b = new THREE.Mesh(beadGeo, mat);
      b.scale.setScalar(0.66);
      b.position.set(
        cx + ((k % 3) - 1) * 0.21,
        0.07 + Math.floor(k / 3) * 0.07,
        cz + ((k % 2) - 0.5) * 0.17
      );
      b.rotation.set((k % 2) * 0.45, k * 0.85, (k % 3) * 0.4);
      b.castShadow = true;
      box.add(b);
    }
  });

  return box;
}

function createHeatGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  grad.addColorStop(0, "rgba(249, 115, 22, 0.45)");
  grad.addColorStop(0.45, "rgba(251, 146, 60, 0.24)");
  grad.addColorStop(0.78, "rgba(253, 186, 116, 0.08)");
  grad.addColorStop(1, "rgba(253, 186, 116, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

  // 3. Sculpted Coral-Orange sloped lower housing (tapers low at +Z nose, rises smoothly toward -Z heel)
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
    const tNose = Math.max(0, Math.min(1, (pz + 0.84) / 1.76)); // 0 = rear heel, 1 = front nose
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

  // 4. Pearl-white upper saddle cowl (two-tone crisp modern appliance finish)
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

  // 5. Recessed Rotary Temperature Dial + glowing amber indicator LED under handle arch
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

  // 6. Ergonomic Swept Handle (Pearl White frame + dark slate soft-touch grip inlay)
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

function buildStackedCraftBooks(): THREE.Group {
  const stack = new THREE.Group();

  const makeBook = (w: number, h: number, d: number, coverHex: number, ribbonHex: number) => {
    const b = new THREE.Group();
    const coverMat = new THREE.MeshPhysicalMaterial({
      color: coverHex,
      roughness: 0.42,
      clearcoat: 0.25,
    });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.8 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), coverMat);
    top.position.y = h - 0.03;
    top.castShadow = true;
    top.receiveShadow = true;

    const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), coverMat);
    bot.position.y = 0.03;
    bot.castShadow = true;

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, d, 16), coverMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.set(-w / 2 + 0.02, h / 2, 0);
    spine.castShadow = true;

    const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.12, d - 0.12), pageMat);
    pages.position.set(0.03, h / 2, 0);
    pages.castShadow = true;

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.018, 0.44),
      new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.5 })
    );
    ribbon.position.set(w * 0.2, 0.07, d / 2 + 0.14);

    b.add(top, bot, spine, pages, ribbon);
    return b;
  };

  const bottomBook = makeBook(3.3, 0.52, 2.5, 0x0284c7, 0xf43f5e);
  const topBook = makeBook(2.55, 0.38, 1.95, 0xf59e0b, 0x10b981);
  topBook.position.set(0.08, 0.52, 0.05);
  topBook.rotation.y = 0.18;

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

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 14, 30), chromeMat);
  ring.position.set(0, 0, -0.78);
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = true;

  const link1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 18), chromeMat);
  link1.position.set(0, 0, -0.38);
  link1.rotation.y = Math.PI / 2;

  const link2 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 10, 18), goldMat);
  link2.position.set(0, 0, -0.18);
  link2.rotation.x = Math.PI / 2;

  kc.add(ring, link1, link2);
  return kc;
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
    renderer.toneMappingExposure = 0.94;
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural Studio RoomEnvironment for crisp metallic & acrylic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const baseDist = visualType === "prep" ? 7.35 : 6.45;
    camera.position.set(0, 4.3, baseDist);
    camera.lookAt(0, 0.2, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.52));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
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

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 0.45);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Realistic Craft Cutting Mat Desk Base (no overlap, high contrast!)
    const matTex = createCuttingMatTexture();
    const cuttingMat = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.06, 5.2),
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.72 })
    );
    cuttingMat.position.y = -0.19;
    cuttingMat.receiveShadow = true;
    cuttingMat.castShadow = true;
    group.add(cuttingMat);

    // Clean 7x7 Pegboard Assembly
    const gridN = 7;
    const spacing = 0.44;
    const half = (gridN - 1) / 2;
    const boardSize = visualType === "prep" ? 3.25 : 3.55;
    const { group: pegboard } = buildPegboardAssembly(boardSize, gridN, spacing);
    pegboard.position.y = -0.05;
    group.add(pegboard);

    const isFused = visualType === "iron" || visualType === "flip" || visualType === "finish";
    const beadGeo = createRealisticBeadGeo(isFused);
    const patternGroup = new THREE.Group();
    group.add(patternGroup);

    let parchmentTex: THREE.CanvasTexture | null = null;
    let heatTex: THREE.CanvasTexture | null = null;
    let animatedTweezers: THREE.Group | null = null;
    let parchmentSheet: THREE.Mesh | null = null;
    let ironGroup: THREE.Group | null = null;
    let heatHalo: THREE.Mesh | null = null;
    let booksGroup: THREE.Group | null = null;

    if (visualType === "prep") {
      // ZERO overlap layout on the 6.6 x 5.2 Cutting Mat:
      // Pegboard left-front; Rolled Wax Paper far-back-left; Organizer Tray top-right; Tweezers bottom-right!
      pegboard.position.set(-1.15, -0.05, 0.45);

      const organizer = buildOrganizerBox(beadGeo);
      organizer.position.set(1.65, -0.14, -0.95);
      organizer.rotation.y = -0.25;
      group.add(organizer);

      const tweezers = buildPrecisionTweezers();
      tweezers.position.set(1.55, -0.11, 1.45);
      tweezers.rotation.set(Math.PI / 2, 0, 0.55);
      group.add(tweezers);

      parchmentTex = createParchmentTexture();
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 2.35, 24),
        new THREE.MeshStandardMaterial({ map: parchmentTex, roughness: 0.55 })
      );
      roll.rotation.z = Math.PI / 2;
      roll.rotation.y = 0.14;
      roll.position.set(-1.15, 0.06, -1.75);
      roll.castShadow = true;
      group.add(roll);
    } else {
      for (let r = 0; r < gridN; r++) {
        for (let c = 0; c < gridN; c++) {
          const hex = HEART_7X7[r][c];
          if (!hex) continue;
          if (visualType === "place" && r <= 1 && c >= 4) continue;

          const mat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(hex),
            roughness: isFused ? 0.18 : 0.3,
            metalness: 0.02,
            clearcoat: isFused ? 0.65 : 0.25,
          });
          const b = new THREE.Mesh(beadGeo, mat);
          b.position.set((c - half) * spacing, 0.0, (r - half) * spacing);
          b.castShadow = true;
          b.receiveShadow = true;
          patternGroup.add(b);
        }
      }
    }

    if (visualType === "place") {
      animatedTweezers = buildPrecisionTweezers();
      const heldBead = new THREE.Mesh(
        beadGeo,
        new THREE.MeshPhysicalMaterial({ color: 0xec4899, roughness: 0.28, clearcoat: 0.3 })
      );
      heldBead.position.set(0, -0.09, 0);
      heldBead.castShadow = true;
      animatedTweezers.add(heldBead);
      animatedTweezers.position.set((5 - half) * spacing, 0.52, (1 - half) * spacing);
      animatedTweezers.rotation.z = -0.18;
      group.add(animatedTweezers);
    }

    if (visualType === "paper" || visualType === "iron") {
      parchmentTex = createParchmentTexture();
      const sheetGeo = new THREE.PlaneGeometry(4.35, 4.35, 16, 16);
      sheetGeo.rotateX(-Math.PI / 2);
      const posAttr = sheetGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const pz = posAttr.getZ(i);
        const edgeDist = Math.max(Math.abs(px), Math.abs(pz)) / 2.15;
        if (edgeDist > 0.72) {
          posAttr.setY(i, Math.pow(edgeDist - 0.72, 2) * 0.38);
        }
      }
      sheetGeo.computeVertexNormals();

      parchmentSheet = new THREE.Mesh(
        sheetGeo,
        new THREE.MeshPhysicalMaterial({
          map: parchmentTex,
          roughness: 0.58,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        })
      );
      parchmentSheet.position.y = visualType === "paper" ? 0.38 : 0.21;
      group.add(parchmentSheet);
    }

    if (visualType === "iron") {
      ironGroup = buildCraftIron();
      ironGroup.position.set(0, 0.23, 0);
      ironGroup.rotation.y = 0.62;
      group.add(ironGroup);

      heatTex = createHeatGlowTexture();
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
      parchmentTex = createParchmentTexture();
      const paperUnder = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.02, 4.1),
        new THREE.MeshStandardMaterial({ map: parchmentTex, transparent: true, opacity: 0.8 })
      );
      paperUnder.position.y = 0.18;
      group.add(paperUnder);

      booksGroup = buildStackedCraftBooks();
      booksGroup.position.y = 0.21;
      booksGroup.rotation.y = 0.12;
      group.add(booksGroup);
    }

    if (visualType === "finish") {
      pegboard.position.set(-0.35, -0.05, 0.35);
      const keychain = buildKeychainHardware();
      keychain.position.set(0, 0.08, -1.65);
      patternGroup.add(keychain);
      patternGroup.position.set(0.15, 0.88, -0.1);
      patternGroup.rotation.x = -0.24;
    }

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.36;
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

    const ro = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!isDragging) {
        rotY += 0.003;
      }
      group.rotation.y = rotY;
      group.rotation.x = rotX * 0.35;

      if (animatedTweezers) {
        animatedTweezers.position.y = 0.3 + Math.abs(Math.sin(t * 2.0)) * 0.36;
      }
      if (parchmentSheet && visualType === "paper") {
        parchmentSheet.position.y = 0.34 + Math.sin(t * 1.9) * 0.08;
      }
      if (ironGroup && heatHalo) {
        const ix = Math.cos(t * 1.65) * 0.32;
        const iz = Math.sin(t * 1.65) * 0.32;
        ironGroup.position.set(ix, 0.23, iz);
        ironGroup.rotation.y = 0.62 + Math.sin(t * 0.9) * 0.16;
        heatHalo.position.set(ix, 0.215, iz);
        const hs = 1 + Math.sin(t * 4.2) * 0.06;
        heatHalo.scale.set(hs, 1, hs);
      }
      if (booksGroup) {
        booksGroup.position.y = 0.2 + Math.abs(Math.sin(t * 1.35)) * 0.1;
      }
      if (visualType === "finish") {
        patternGroup.position.y = 0.85 + Math.sin(t * 1.9) * 0.1;
      }

      const zDist = baseDist / Math.max(0.65, Math.min(2.0, zoomRef.current));
      camera.position.set(0, 4.3 / Math.max(0.7, zoomRef.current * 0.9), zDist);
      camera.lookAt(0, 0.2, 0);

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (interactive) {
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
      }
      matTex.dispose();
      parchmentTex?.dispose();
      heatTex?.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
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
