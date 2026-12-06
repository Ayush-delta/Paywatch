"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeCardVisual() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 360;
    let height = container.clientHeight || 230;

    // Check prefers-color-scheme
    const isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5.2);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.1 : 1.3;
    container.appendChild(renderer.domElement);

    // Subtle Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.9 : 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(isDark ? 0x60a5fa : 0x2563eb, isDark ? 1.8 : 1.4);
    dirLight1.position.set(4, 4, 4);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight2.position.set(-4, -2, 3);
    scene.add(dirLight2);

    // Card Canvas Texture
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      // Background Gradient matching theme
      const grad = ctx.createLinearGradient(0, 0, 1024, 640);
      if (isDark) {
        grad.addColorStop(0, "#10151f");
        grad.addColorStop(0.5, "#151c28");
        grad.addColorStop(1, "#0d121c");
      } else {
        grad.addColorStop(0, "#1e293b");
        grad.addColorStop(0.6, "#0f172a");
        grad.addColorStop(1, "#1e293b");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 640);

      // Subtle fine diagonal lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      for (let i = -640; i < 1024; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 400, 640);
        ctx.stroke();
      }

      // Brand Title
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 38px Manrope, sans-serif";
      ctx.fillText("PAYWATCH", 70, 95);

      ctx.fillStyle = isDark ? "#60a5fa" : "#93c5fd";
      ctx.font = "500 20px Manrope, sans-serif";
      ctx.fillText("Subscription Tracker", 70, 130);

      // Gold EMV Smart Chip
      const chipGrad = ctx.createLinearGradient(70, 175, 185, 260);
      chipGrad.addColorStop(0, "#fde047");
      chipGrad.addColorStop(0.5, "#eab308");
      chipGrad.addColorStop(1, "#ca8a04");
      ctx.fillStyle = chipGrad;
      ctx.beginPath();
      ctx.roundRect(70, 175, 115, 85, 10);
      ctx.fill();

      // Chip internal circuit
      ctx.strokeStyle = "rgba(0,0,0,0.3)";
      ctx.lineWidth = 2;
      ctx.strokeRect(95, 175, 65, 85);

      // Contactless Icon
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2.5;
      for (let r = 14; r <= 28; r += 7) {
        ctx.beginPath();
        ctx.arc(225, 218, r, -0.6, 0.6);
        ctx.stroke();
      }

      // Masked Card Number
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 42px monospace";
      ctx.fillText("••••  ••••  ••••  4281", 70, 390);

      // Expiry & Name
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 18px Manrope, sans-serif";
      ctx.fillText("EXPIRES", 70, 460);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 22px Manrope, sans-serif";
      ctx.fillText("08/28", 170, 460);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "600 26px Manrope, sans-serif";
      ctx.fillText("PERSONAL TRACKER", 70, 530);

      // Simple Clean Accent Pill
      ctx.fillStyle = isDark ? "rgba(59, 130, 246, 0.35)" : "rgba(37, 99, 235, 0.45)";
      ctx.beginPath();
      ctx.arc(880, 500, 55, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.beginPath();
      ctx.arc(935, 500, 55, 0, Math.PI * 2);
      ctx.fill();
    }

    const frontTexture = new THREE.CanvasTexture(canvas);
    frontTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // 3D Geometry
    const cardGeo = new THREE.BoxGeometry(3.5, 2.2, 0.05);

    const sideMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0x334155,
      metalness: 0.7,
      roughness: 0.3,
    });

    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      metalness: 0.6,
      roughness: 0.3,
    });

    const backMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.5,
      roughness: 0.4,
    });

    const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, backMat];

    const cardGroup = new THREE.Group();
    const cardMesh = new THREE.Mesh(cardGeo, materials);
    cardGroup.add(cardMesh);

    // Initial position
    cardGroup.rotation.y = -0.18;
    cardGroup.rotation.x = 0.1;
    scene.add(cardGroup);

    // Mouse Interaction
    let targetRotX = 0.1;
    let targetRotY = -0.18;

    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotY = -0.18 + x * 0.35;
      targetRotX = 0.1 - y * 0.25;
    };

    container.addEventListener("mousemove", onPointerMove);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 360;
      height = container.clientHeight || 230;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth damped rotation
      cardGroup.rotation.x += (targetRotX - cardGroup.rotation.x) * 0.08;
      cardGroup.rotation.y += (targetRotY - cardGroup.rotation.y) * 0.08;

      // Calm subtle levitation
      cardGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousemove", onPointerMove);
      renderer.dispose();
      cardGeo.dispose();
      frontTexture.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative h-[220px] w-full cursor-pointer select-none sm:h-[250px]"
    />
  );
}
