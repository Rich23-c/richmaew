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

function createBeadMesh(hex: string, flatMelt = false): THREE.Mesh {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 0.34, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, flatMelt ? 0.04 : 0.13, 0, Math.PI * 2, true);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: flatMelt ? 0.25 : 0.38,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: flatMelt ? 0.22 : 0.38,
    metalness: 0.05,
  });
  return new THREE.Mesh(geo, mat);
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

    const width = Math.max(180, container.clientWidth || 320);
    const height = Math.max(180, container.clientHeight || 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const baseDist = 6.8;
    camera.position.set(0, 4.1, baseDist);
    camera.lookAt(0, 0.25, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(4, 8, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 0.7);
    fillLight.position.set(-4, 3, -4);
    scene.add(fillLight);

    const group = new THREE.Group();
    scene.add(group);

    // Always show Pegboard base with visible plastic pins
    const boardGeo = new THREE.BoxGeometry(3.8, 0.18, 3.8);
    const boardMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.38,
      metalness: 0.04,
    });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.y = -0.14;
    group.add(board);

    const pinGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.28, 10);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1 });
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.set(c * 0.84, 0.08, r * 0.84);
        group.add(pin);
      }
    }

    const palette = ["#EC4899", "#FDE047", "#06B6D4", "#34D399", "#F97316", "#C084FC"];
    const floatGroup = new THREE.Group();
    group.add(floatGroup);

    if (visualType === "prep") {
      // Step 1: Empty pegboard + tweezers + loose sorted bead clusters beside tray
      const armGeo = new THREE.BoxGeometry(0.08, 1.6, 0.14);
      const armMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.2 });
      const leftArm = new THREE.Mesh(armGeo, armMat);
      leftArm.position.set(-1.35, 0.9, 1.05);
      leftArm.rotation.set(0.3, 0, -0.35);
      const rightArm = new THREE.Mesh(armGeo, armMat);
      rightArm.position.set(-1.15, 0.9, 1.05);
      rightArm.rotation.set(0.3, 0, -0.2);
      group.add(leftArm, rightArm);

      [
        [-2.35, -0.4, "#FDE047"],
        [-2.2, 0.35, "#EC4899"],
        [2.3, -0.35, "#06B6D4"],
        [2.25, 0.45, "#34D399"],
      ].forEach(([bx, bz, hex], idx) => {
        const loose = createBeadMesh(hex as string, false);
        loose.position.set(bx as number, -0.05, bz as number);
        loose.rotation.z = idx * 0.35;
        group.add(loose);
      });
    } else if (visualType === "place") {
      // Step 2: Half-filled pegboard showing plastic pins in empty holes + tweezers placing bead
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          if (r === -1 && c >= 0) continue; // Leave top-right pegs empty so pins show clearly
          const idx = (r + 1) * 3 + (c + 1);
          const bead = createBeadMesh(palette[idx % palette.length], false);
          bead.position.set(c * 0.84, 0, r * 0.84);
          group.add(bead);
        }
      }
      const armGeo = new THREE.BoxGeometry(0.08, 1.4, 0.14);
      const armMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.25 });
      const leftArm = new THREE.Mesh(armGeo, armMat);
      leftArm.position.set(0.7, 1.2, 0.05);
      leftArm.rotation.z = 0.25;
      const rightArm = new THREE.Mesh(armGeo, armMat);
      rightArm.position.set(0.9, 1.2, 0.05);
      rightArm.rotation.z = 0.12;
      group.add(leftArm, rightArm);
    } else {
      // Steps 3-6: Full 3x3 pattern (fused on steps 4-6; floating piece + keyring on step 6)
      const isFused = visualType === "iron" || visualType === "flip" || visualType === "finish";
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          const idx = (r + 1) * 3 + (c + 1);
          const color = idx === 4 ? accentHex : palette[idx % palette.length];
          const bead = createBeadMesh(color, isFused);
          bead.position.set(c * 0.84, 0, r * 0.84);
          floatGroup.add(bead);
        }
      }
    }

    // Translucent parchment paper for Steps 3 & 4
    if (visualType === "paper" || visualType === "iron") {
      const paperGeo = new THREE.BoxGeometry(4.25, 0.035, 4.25);
      const paperMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
        roughness: 0.75,
      });
      const paper = new THREE.Mesh(paperGeo, paperMat);
      paper.position.y = 0.52;
      group.add(paper);
    }

    // Iron + Warm Heat Glow Ring for Step 4
    let ironGroup: THREE.Group | null = null;
    let heatRing: THREE.Mesh | null = null;
    if (visualType === "iron") {
      ironGroup = new THREE.Group();
      const soleGeo = new THREE.ConeGeometry(0.9, 1.65, 3);
      soleGeo.rotateX(Math.PI / 2);
      soleGeo.scale(1, 0.22, 1);
      const soleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.2 });
      const sole = new THREE.Mesh(soleGeo, soleMat);

      const bodyGeo = new THREE.BoxGeometry(0.95, 0.52, 1.15);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.set(0, 0.36, -0.1);

      ironGroup.add(sole, body);
      ironGroup.position.set(0, 0.75, 0);
      group.add(ironGroup);

      const glowGeo = new THREE.RingGeometry(0.7, 1.35, 28);
      glowGeo.rotateX(-Math.PI / 2);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      });
      heatRing = new THREE.Mesh(glowGeo, glowMat);
      heatRing.position.y = 0.55;
      group.add(heatRing);
    }

    // Hardcover Book Pressing Weight for Step 5
    let bookMesh: THREE.Mesh | null = null;
    if (visualType === "flip") {
      const bookGeo = new THREE.BoxGeometry(3.4, 0.72, 2.7);
      const bookMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 });
      bookMesh = new THREE.Mesh(bookGeo, bookMat);
      bookMesh.position.y = 0.88;
      group.add(bookMesh);
    }

    // Fused piece floating above empty tray + Gold Keyring for Step 6
    if (visualType === "finish") {
      floatGroup.position.y = 1.05;
      const ringGeo = new THREE.TorusGeometry(0.42, 0.075, 12, 24);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 0.16, -1.55);
      ring.rotation.x = Math.PI / 2;
      floatGroup.add(ring);
    }

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.42;
    let rotX = 0.24;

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
      rotX = Math.max(-0.5, Math.min(0.9, rotX + (e.clientY - prevY) * 0.01));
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
      const w = Math.max(180, container.clientWidth);
      const h = Math.max(180, container.clientHeight);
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
        rotY += 0.004;
      }
      group.rotation.y = rotY;
      group.rotation.x = rotX * 0.32;

      if (ironGroup) {
        ironGroup.position.x = Math.cos(t * 2.2) * 0.5;
        ironGroup.position.z = Math.sin(t * 2.2) * 0.5;
      }
      if (heatRing) {
        const s = 1 + Math.sin(t * 4) * 0.08;
        heatRing.scale.set(s, s, 1);
      }
      if (bookMesh) {
        bookMesh.position.y = 0.8 + Math.abs(Math.sin(t * 1.6)) * 0.22;
      }
      if (visualType === "finish") {
        floatGroup.position.y = 1.0 + Math.sin(t * 2.1) * 0.16;
      }

      const zDist = baseDist / Math.max(0.65, Math.min(2.0, zoomRef.current));
      camera.position.set(0, 4.1 / Math.max(0.7, zoomRef.current * 0.9), zDist);
      camera.lookAt(0, 0.25, 0);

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
