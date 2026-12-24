"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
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

function createRealisticBeadGeo(fused = false): THREE.LatheGeometry {
  const outer = fused ? 0.255 : 0.23;
  const inner = fused ? 0.032 : 0.088;
  const h = fused ? 0.19 : 0.28;
  const r = fused ? 0.04 : 0.032;

  const pts = [
    new THREE.Vector2(inner, 0),
    new THREE.Vector2(outer - r, 0),
    new THREE.Vector2(outer, r),
    new THREE.Vector2(outer, h - r),
    new THREE.Vector2(outer - r, h),
    new THREE.Vector2(inner + 0.015, h),
    new THREE.Vector2(inner, h - 0.02),
    new THREE.Vector2(inner, 0),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createRoundedBoardMesh(size: number, radius = 0.28, thickness = 0.14): THREE.Mesh {
  const hs = size / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hs + radius, -hs);
  shape.lineTo(hs - radius, -hs);
  shape.quadraticCurveTo(hs, -hs, hs, -hs + radius);
  shape.lineTo(hs, hs - radius);
  shape.quadraticCurveTo(hs, hs, hs - radius, hs);
  shape.lineTo(-hs + radius, hs);
  shape.quadraticCurveTo(-hs, hs, -hs, hs - radius);
  shape.lineTo(-hs, -hs + radius);
  shape.quadraticCurveTo(-hs, -hs, -hs + radius, -hs);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.18,
    metalness: 0.02,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.5,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

function buildPrecisionTweezers(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.22,
  });

  const makeArm = (sign: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.35, 0),
      new THREE.Vector3(sign * 0.11, 0.85, 0),
      new THREE.Vector3(sign * 0.095, 0.35, 0),
      new THREE.Vector3(sign * 0.025, 0.0, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, 20, 0.036, 8, false);
    const m = new THREE.Mesh(geo, steelMat);
    m.castShadow = true;
    return m;
  };

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), steelMat);
  cap.position.y = 1.38;
  cap.castShadow = true;

  g.add(makeArm(-1), makeArm(1), cap);
  return g;
}

function buildBeadOrganizerBox(beadGeo: THREE.LatheGeometry): THREE.Group {
  const box = new THREE.Group();
  const plasticMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.18,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.6,
  });

  // Base + 4 walls + center cross dividers
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.4), plasticMat);
  base.receiveShadow = true;
  base.castShadow = true;
  box.add(base);

  const wallH = 0.28;
  const walls: Array<[number, number, number, number, number]> = [
    [1.9, wallH, 0.06, 0, -0.67],
    [1.9, wallH, 0.06, 0, 0.67],
    [0.06, wallH, 1.4, -0.92, 0],
    [0.06, wallH, 1.4, 0.92, 0],
    [0.05, wallH * 0.9, 1.32, 0, 0],
    [1.82, wallH * 0.9, 0.05, 0, 0],
  ];
  walls.forEach(([w, h, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasticMat);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    box.add(m);
  });

  // Fill 4 compartments with mini beads
  const compColors = ["#FDE047", "#EC4899", "#06B6D4", "#34D399"];
  const compOffsets: Array<[number, number]> = [
    [-0.46, -0.34],
    [0.46, -0.34],
    [-0.46, 0.34],
    [0.46, 0.34],
  ];
  compColors.forEach((hex, ci) => {
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32 });
    const [ox, oz] = compOffsets[ci];
    for (let k = 0; k < 5; k++) {
      const b = new THREE.Mesh(beadGeo, mat);
      b.scale.setScalar(0.68);
      b.position.set(ox + ((k % 3) - 1) * 0.22, 0.08 + Math.floor(k / 3) * 0.08, oz + ((k % 2) - 0.5) * 0.18);
      b.rotation.set((k % 2) * 0.4, k * 0.9, (k % 3) * 0.5);
      b.castShadow = true;
      box.add(b);
    }
  });

  return box;
}

function buildCraftIron(): THREE.Group {
  const iron = new THREE.Group();

  // Teardrop metallic soleplate
  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, 1.05);
  soleShape.bezierCurveTo(0.55, 0.55, 0.68, -0.35, 0.52, -0.82);
  soleShape.quadraticCurveTo(0, -0.95, -0.52, -0.82);
  soleShape.bezierCurveTo(-0.68, -0.35, -0.55, 0.55, 0, 1.05);

  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  soleGeo.rotateX(-Math.PI / 2);
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.18,
  });
  const sole = new THREE.Mesh(soleGeo, soleMat);
  sole.castShadow = true;
  iron.add(sole);

  // Coral skirt housing
  const skirtGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 2,
  });
  skirtGeo.rotateX(-Math.PI / 2);
  const skirtMat = new THREE.MeshPhysicalMaterial({
    color: 0xf97316,
    roughness: 0.28,
    clearcoat: 0.5,
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.scale.set(0.92, 1, 0.92);
  skirt.position.y = 0.11;
  skirt.castShadow = true;
  iron.add(skirt);

  // Sleek curved handle arch
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, 0.38),
    new THREE.Vector3(0, 0.78, 0.16),
    new THREE.Vector3(0, 0.82, -0.38),
    new THREE.Vector3(0, 0.32, -0.62),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.11, 12, false);
  const handleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.2,
    clearcoat: 0.6,
  });
  const handle = new THREE.Mesh(handleGeo, handleMat);
  handle.castShadow = true;
  iron.add(handle);

  // Temperature dial knob
  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.1, 18),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
  );
  dial.position.set(0, 0.38, -0.05);
  iron.add(dial);

  return iron;
}

function buildHardcoverBook(): THREE.Group {
  const book = new THREE.Group();

  const coverMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.38,
    clearcoat: 0.25,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    roughness: 0.75,
  });

  // Top & Bottom cover boards
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.08, 2.75), coverMat);
  topBoard.position.y = 0.54;
  topBoard.castShadow = true;
  topBoard.receiveShadow = true;

  const botBoard = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.08, 2.75), coverMat);
  botBoard.position.y = 0.04;
  botBoard.castShadow = true;

  // Rounded Spine
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 2.75, 16), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.set(-1.76, 0.29, 0);
  spine.castShadow = true;

  // Cream Page Block recessed slightly inside cover
  const pages = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.44, 2.62), pageMat);
  pages.position.set(0.04, 0.29, 0);
  pages.castShadow = true;

  // Coral ribbon bookmark sticking out
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 })
  );
  ribbon.position.set(0.7, 0.09, 1.48);

  book.add(topBoard, botBoard, spine, pages, ribbon);
  return book;
}

function buildKeychainAssembly(): THREE.Group {
  const kc = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.9,
    roughness: 0.16,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.15,
  });

  // Large split keyring
  const splitRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 12, 28), silverMat);
  splitRing.position.set(0, 0, -0.78);
  splitRing.rotation.x = Math.PI / 2;
  splitRing.castShadow = true;

  // Chain links
  const link1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.032, 10, 18), silverMat);
  link1.position.set(0, 0, -0.34);
  link1.rotation.y = Math.PI / 2;

  const link2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 10, 18), goldMat);
  link2.position.set(0, 0, -0.14);
  link2.rotation.x = Math.PI / 2;

  kc.add(splitRing, link1, link2);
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

    const width = Math.max(220, container.clientWidth || 360);
    const height = Math.max(220, container.clientHeight || 360);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const baseDist = 7.4;
    camera.position.set(0, 4.7, baseDist);
    camera.lookAt(0, 0.2, 0);

    // Rich Studio 3-Point + Hemisphere Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 0.55);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Clean Studio Cutting Mat Pad underneath
    const matDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(3.45, 3.45, 0.04, 48),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88 })
    );
    matDisk.position.y = -0.2;
    matDisk.receiveShadow = true;
    group.add(matDisk);

    const matRing = new THREE.Mesh(
      new THREE.RingGeometry(3.32, 3.38, 48),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
    );
    matRing.rotation.x = -Math.PI / 2;
    matRing.position.y = -0.175;
    group.add(matRing);

    // 7x7 Realistic Pegboard
    const gridN = 7;
    const spacing = 0.52;
    const half = (gridN - 1) / 2;
    const board = createRoundedBoardMesh(4.1, 0.3, 0.14);
    board.position.y = -0.16;
    group.add(board);

    // 49 Instanced Peg Pins
    const pinGeo = new THREE.CylinderGeometry(0.058, 0.072, 0.28, 12);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3 });
    const pinInst = new THREE.InstancedMesh(pinGeo, pinMat, gridN * gridN);
    const dummy = new THREE.Object3D();
    let pi = 0;
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        dummy.position.set((c - half) * spacing, 0.08, (r - half) * spacing);
        dummy.updateMatrix();
        pinInst.setMatrixAt(pi++, dummy.matrix);
      }
    }
    pinInst.instanceMatrix.needsUpdate = true;
    pinInst.castShadow = true;
    group.add(pinInst);

    const isFused = visualType === "iron" || visualType === "flip" || visualType === "finish";
    const beadGeo = createRealisticBeadGeo(isFused);
    const patternGroup = new THREE.Group();
    group.add(patternGroup);

    // Populate beads according to step
    if (visualType === "prep") {
      // Organizer box + Tweezers + Parchment roll beside bare pegboard
      board.position.set(-0.55, -0.16, 0.25);
      pinInst.position.set(-0.55, 0, 0.25);

      const organizer = buildBeadOrganizerBox(beadGeo);
      organizer.position.set(1.55, -0.14, -1.05);
      organizer.rotation.y = -0.35;
      group.add(organizer);

      const tweezers = buildPrecisionTweezers();
      tweezers.position.set(1.55, -0.05, 0.85);
      tweezers.rotation.set(Math.PI / 2, 0, 0.55);
      group.add(tweezers);

      // Rolled Parchment Paper cylinder
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 2.2, 20),
        new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.7 })
      );
      roll.rotation.z = Math.PI / 2;
      roll.rotation.y = 0.25;
      roll.position.set(-0.4, 0.07, -1.85);
      roll.castShadow = true;
      group.add(roll);
    } else {
      for (let r = 0; r < gridN; r++) {
        for (let c = 0; c < gridN; c++) {
          const hex = HEART_7X7[r][c];
          if (!hex) continue;
          // Step 2: leave top-right 3 beads unplaced so bare peg pins show clearly!
          if (visualType === "place" && r <= 1 && c >= 4) continue;

          const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(hex),
            roughness: isFused ? 0.2 : 0.34,
            metalness: 0.04,
          });
          const b = new THREE.Mesh(beadGeo, mat);
          b.position.set((c - half) * spacing, 0.0, (r - half) * spacing);
          b.castShadow = true;
          b.receiveShadow = true;
          patternGroup.add(b);
        }
      }
    }

    // Animated step-specific props
    let animatedTweezers: THREE.Group | null = null;
    let parchmentSheet: THREE.Mesh | null = null;
    let ironGroup: THREE.Group | null = null;
    let heatHalo: THREE.Mesh | null = null;
    let bookGroup: THREE.Group | null = null;

    if (visualType === "place") {
      animatedTweezers = buildPrecisionTweezers();
      const heldBead = new THREE.Mesh(
        beadGeo,
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.32 })
      );
      heldBead.position.set(0, -0.1, 0);
      heldBead.castShadow = true;
      animatedTweezers.add(heldBead);
      animatedTweezers.position.set(1.04, 0.55, -1.04);
      animatedTweezers.rotation.z = -0.2;
      group.add(animatedTweezers);
    }

    if (visualType === "paper" || visualType === "iron") {
      // Subdivided curved translucent parchment paper
      const sheetGeo = new THREE.PlaneGeometry(4.85, 4.85, 16, 16);
      sheetGeo.rotateX(-Math.PI / 2);
      const posAttr = sheetGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const pz = posAttr.getZ(i);
        const edgeDist = Math.max(Math.abs(px), Math.abs(pz)) / 2.4;
        if (edgeDist > 0.72) {
          posAttr.setY(i, Math.pow(edgeDist - 0.72, 2) * 0.45);
        }
      }
      sheetGeo.computeVertexNormals();

      parchmentSheet = new THREE.Mesh(
        sheetGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.65,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
        })
      );
      parchmentSheet.position.y = visualType === "paper" ? 0.42 : 0.24;
      group.add(parchmentSheet);
    }

    if (visualType === "iron") {
      ironGroup = buildCraftIron();
      ironGroup.position.set(0, 0.29, 0);
      group.add(ironGroup);

      const haloGeo = new THREE.RingGeometry(0.45, 1.3, 32);
      haloGeo.rotateX(-Math.PI / 2);
      heatHalo = new THREE.Mesh(
        haloGeo,
        new THREE.MeshBasicMaterial({
          color: 0xfb923c,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
        })
      );
      heatHalo.position.y = 0.26;
      group.add(heatHalo);
    }

    if (visualType === "flip") {
      // Paper underneath + Heavy Hardcover Book pressing flat
      const paperUnder = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, 0.02, 4.5),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
      );
      paperUnder.position.y = 0.21;
      group.add(paperUnder);

      bookGroup = buildHardcoverBook();
      bookGroup.position.y = 0.25;
      bookGroup.rotation.y = 0.14;
      group.add(bookGroup);
    }

    if (visualType === "finish") {
      // Fused Candy Heart lifted gracefully above empty pegboard with Keychain attached!
      const keychain = buildKeychainAssembly();
      keychain.position.set(0, 0.1, -2.05);
      patternGroup.add(keychain);
      patternGroup.position.y = 0.95;
      patternGroup.rotation.x = -0.18;
    }

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.44;
    let rotX = 0.18;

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
      rotX = Math.max(-0.45, Math.min(0.85, rotX + (e.clientY - prevY) * 0.01));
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
      const w = Math.max(220, container.clientWidth);
      const h = Math.max(220, container.clientHeight);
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
        rotY += 0.0035;
      }
      group.rotation.y = rotY;
      group.rotation.x = rotX * 0.35;

      if (animatedTweezers) {
        animatedTweezers.position.y = 0.34 + Math.abs(Math.sin(t * 2.1)) * 0.38;
      }
      if (parchmentSheet && visualType === "paper") {
        parchmentSheet.position.y = 0.38 + Math.sin(t * 2) * 0.09;
      }
      if (ironGroup && heatHalo) {
        const ix = Math.cos(t * 1.9) * 0.48;
        const iz = Math.sin(t * 1.9) * 0.48;
        ironGroup.position.set(ix, 0.28, iz);
        ironGroup.rotation.y = Math.sin(t * 0.95) * 0.25;
        heatHalo.position.set(ix, 0.25, iz);
        const hs = 1 + Math.sin(t * 4.5) * 0.08;
        heatHalo.scale.set(hs, hs, 1);
      }
      if (bookGroup) {
        bookGroup.position.y = 0.23 + Math.abs(Math.sin(t * 1.4)) * 0.14;
      }
      if (visualType === "finish") {
        patternGroup.position.y = 0.92 + Math.sin(t * 2) * 0.12;
      }

      const zDist = baseDist / Math.max(0.65, Math.min(2.0, zoomRef.current));
      camera.position.set(0, 4.7 / Math.max(0.7, zoomRef.current * 0.9), zDist);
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
