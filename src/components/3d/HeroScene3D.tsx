"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { soundFx } from "../ui/AudioFeedback";
import { Sparkles, RefreshCw, Eye, Zap, Compass } from "lucide-react";

interface HeroScene3DProps {
  temperature?: number; // 0.1 (deterministic) to 1.5 (creative)
  onPulseTriggered?: () => void;
}

export type SceneMode = "neural" | "lattice" | "disc";

export const HeroScene3D: React.FC<HeroScene3DProps> = ({
  temperature = 0.7,
  onPulseTriggered,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // UI state for controls
  const [sceneMode, setSceneMode] = useState<SceneMode>("neural");
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);
  const [angles, setAngles] = useState<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });
  const [isInteracting, setIsInteracting] = useState<boolean>(false);

  // References to keep mutable values for animation loop
  const stateRef = useRef({
    temperature: 0.7,
    sceneMode: "neural" as SceneMode,
    isWireframe: false,
    isDragging: false,
    prevPointer: { x: 0, y: 0 },
    rotationVelocity: { x: 0, y: 0 },
    mouseTarget: { x: 0, y: 0 },
    pulseProgress: 0,
    isPulsing: false,
  });

  // Sync props to mutable ref
  useEffect(() => {
    stateRef.current.temperature = temperature;
  }, [temperature]);

  useEffect(() => {
    stateRef.current.sceneMode = sceneMode;
  }, [sceneMode]);

  useEffect(() => {
    stateRef.current.isWireframe = isWireframe;
  }, [isWireframe]);

  // Pulse shockwave trigger
  const triggerPulse = useCallback(() => {
    stateRef.current.isPulsing = true;
    stateRef.current.pulseProgress = 1.0;
    soundFx.playPulse();
    if (onPulseTriggered) onPulseTriggered();
  }, [onPulseTriggered]);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    // --- THREE.JS SETUP ---
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffedd6, 3.5); // Oryzo champagne warm key light
    keyLight.position.set(5, 5, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x818cf8, 2.5); // Indigo fill light
    fillLight.position.set(-6, -4, -4);
    scene.add(fillLight);

    const pointLight = new THREE.PointLight(0xff9d42, 4, 15); // Oryzo amber core point light
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    const cyberLight = new THREE.PointLight(0x22d3ee, 3, 12); // Cyan accent point light
    cyberLight.position.set(3, -2, 2);
    scene.add(cyberLight);

    // --- SCENE ROOT GROUP ---
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // --- OBJECT 1: NEURAL CORE (Icosahedron + nested rings) ---
    const neuralGroup = new THREE.Group();
    coreGroup.add(neuralGroup);

    // Outer Geodesic Crystal
    const icoGeometry = new THREE.IcosahedronGeometry(1.8, 1);
    const icoMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x181824,
      emissive: 0x6366f1,
      emissiveIntensity: 0.25,
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.85,
      wireframe: false,
    });
    const icoMesh = new THREE.Mesh(icoGeometry, icoMaterial);
    neuralGroup.add(icoMesh);

    // Wireframe cage overlay for depth
    const icoWireMaterial = new THREE.MeshBasicMaterial({
      color: 0xffedd6,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const icoWireMesh = new THREE.Mesh(icoGeometry, icoWireMaterial);
    icoWireMesh.scale.set(1.002, 1.002, 1.002);
    neuralGroup.add(icoWireMesh);

    // Central Glowing Quantum Core
    const innerGeo = new THREE.OctahedronGeometry(0.75, 2);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xff9d42,
      emissive: 0xff9d42,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      metalness: 0.9,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    neuralGroup.add(innerMesh);

    // Ring 1 (Toroidal Accelerator)
    const ring1Geo = new THREE.TorusGeometry(2.35, 0.028, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xffedd6,
      emissive: 0xffedd6,
      emissiveIntensity: 0.8,
      metalness: 0.95,
      roughness: 0.1,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    neuralGroup.add(ring1Mesh);

    // Ring 2 (Gimbal Outer Track)
    const ring2Geo = new THREE.TorusGeometry(2.7, 0.022, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.6,
      metalness: 0.95,
      roughness: 0.1,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.x = Math.PI / 3;
    neuralGroup.add(ring2Mesh);

    // Orbiting Satellite Nodes
    const nodeGroup = new THREE.Group();
    neuralGroup.add(nodeGroup);
    const nodeCount = 6;
    const nodeMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const nodeGeo = new THREE.SphereGeometry(0.09, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xffedd6 : 0x00f0ff,
        emissive: i % 2 === 0 ? 0xff9d42 : 0x00f0ff,
        emissiveIntensity: 1.8,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMeshes.push(node);
      nodeGroup.add(node);
    }

    // --- OBJECT 2: SWARM DISC (Direct Oryzo Coaster Tribute) ---
    const discGroup = new THREE.Group();
    discGroup.visible = false;
    coreGroup.add(discGroup);

    // Precision engineered disc cylinder
    const discGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.35, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x1f1f2e,
      emissive: 0x0c0c16,
      roughness: 0.35,
      metalness: 0.8,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.rotation.x = Math.PI / 2.8;
    discGroup.add(discMesh);

    // Circular Top Inlay Groove (Warm cork-gold laser perimeter)
    const grooveGeo = new THREE.RingGeometry(1.6, 2.05, 64);
    const grooveMat = new THREE.MeshBasicMaterial({
      color: 0xff9d42,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const grooveMesh = new THREE.Mesh(grooveGeo, grooveMat);
    grooveMesh.position.z = 0.18;
    grooveMesh.rotation.x = Math.PI / 2.8;
    discGroup.add(grooveMesh);

    // Orbiting disc perimeter ring
    const discPerimeterGeo = new THREE.TorusGeometry(2.6, 0.03, 16, 100);
    const discPerimeterMat = new THREE.MeshStandardMaterial({
      color: 0xffedd6,
      emissive: 0xffedd6,
      emissiveIntensity: 1.0,
      metalness: 0.9,
    });
    const discPerimeterMesh = new THREE.Mesh(discPerimeterGeo, discPerimeterMat);
    discPerimeterMesh.rotation.x = Math.PI / 2.8;
    discGroup.add(discPerimeterMesh);

    // --- OBJECT 3: QUANTUM LATTICE ---
    const latticeGroup = new THREE.Group();
    latticeGroup.visible = false;
    coreGroup.add(latticeGroup);

    const latticeGeo = new THREE.DodecahedronGeometry(2.1, 1);
    const latticeMat = new THREE.MeshStandardMaterial({
      color: 0x030308,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.4,
      wireframe: true,
      roughness: 0.1,
    });
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
    latticeGroup.add(latticeMesh);

    // Nested inner gyro dodecahedron
    const latticeInnerGeo = new THREE.IcosahedronGeometry(1.2, 0);
    const latticeInnerMat = new THREE.MeshStandardMaterial({
      color: 0xffedd6,
      wireframe: true,
      emissive: 0xff9d42,
      emissiveIntensity: 1.2,
    });
    const latticeInnerMesh = new THREE.Mesh(latticeInnerGeo, latticeInnerMat);
    latticeGroup.add(latticeInnerMesh);

    // --- DEEP PARTICLE FIELD (1,200 Particles) ---
    const particleCount = 1200;
    const particlePositions = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorWarm = new THREE.Color(0xffedd6);
    const colorIndigo = new THREE.Color(0x818cf8);
    const colorCyan = new THREE.Color(0x22d3ee);

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.5 + Math.random() * 4.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      particlePositions[i * 3] = x;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = z;

      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = y;
      originalPositions[i * 3 + 2] = z;

      // Color variation across particles
      const mixRatio = Math.random();
      const pColor = mixRatio < 0.4 ? colorWarm : mixRatio < 0.75 ? colorIndigo : colorCyan;
      particleColors[i * 3] = pColor.r;
      particleColors[i * 3 + 1] = pColor.g;
      particleColors[i * 3 + 2] = pColor.b;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    // Canvas particle texture for smooth antialiased circular glow points
    const createParticleTexture = () => {
      const pCanvas = document.createElement("canvas");
      pCanvas.width = 64;
      pCanvas.height = 64;
      const pCtx = pCanvas.getContext("2d");
      if (pCtx) {
        const gradient = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
        gradient.addColorStop(0.3, "rgba(255, 237, 214, 0.8)");
        gradient.addColorStop(0.7, "rgba(99, 102, 241, 0.3)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        pCtx.fillStyle = gradient;
        pCtx.beginPath();
        pCtx.arc(32, 32, 32, 0, Math.PI * 2);
        pCtx.fill();
      }
      return new THREE.CanvasTexture(pCanvas);
    };

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      map: createParticleTexture(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // --- INTERACTION HANDLERS ---
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.prevPointer = { x: e.clientX, y: e.clientY };
      setIsInteracting(true);
      soundFx.playClick(600);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.mouseTarget.x = mouseX;
      stateRef.current.mouseTarget.y = mouseY;

      if (stateRef.current.isDragging) {
        const deltaX = e.clientX - stateRef.current.prevPointer.x;
        const deltaY = e.clientY - stateRef.current.prevPointer.y;

        stateRef.current.rotationVelocity.y = deltaX * 0.007;
        stateRef.current.rotationVelocity.x = deltaY * 0.007;

        coreGroup.rotation.y += stateRef.current.rotationVelocity.y;
        coreGroup.rotation.x += stateRef.current.rotationVelocity.x;

        stateRef.current.prevPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = () => {
      stateRef.current.isDragging = false;
      setIsInteracting(false);
    };

    const onDoubleClick = () => {
      triggerPulse();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("dblclick", onDoubleClick);

    // --- RESIZE HANDLER ---
    const onResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener("resize", onResize);

    // --- ANIMATION LOOP ---
    let frameId: number;
    let clock = new THREE.Clock();
    let frameCounter = 0;
    let lastFpsTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const currentTemp = stateRef.current.temperature;
      const tempSpeedMultiplier = 0.5 + currentTemp * 0.9;

      // Mode visibility toggling
      const activeMode = stateRef.current.sceneMode;
      neuralGroup.visible = activeMode === "neural";
      discGroup.visible = activeMode === "disc";
      latticeGroup.visible = activeMode === "lattice";

      // Wireframe state updates
      icoMaterial.wireframe = stateRef.current.isWireframe;
      discMaterial.wireframe = stateRef.current.isWireframe;

      // Dynamic Color Shifting based on Temperature
      // Low temp (0.1) = cool deterministic cyan; mid temp (0.7) = indigo/purple; high temp (1.5) = warm Oryzo amber/champagne gold
      if (currentTemp > 1.0) {
        pointLight.color.setHex(0xff9d42);
        pointLight.intensity = 5.0;
        keyLight.intensity = 4.0;
      } else if (currentTemp < 0.4) {
        pointLight.color.setHex(0x06b6d4);
        pointLight.intensity = 2.5;
        keyLight.intensity = 2.0;
      } else {
        pointLight.color.setHex(0xffedd6);
        pointLight.intensity = 3.5;
      }

      // Inertia decay for drag rotation
      if (!stateRef.current.isDragging) {
        coreGroup.rotation.y += (stateRef.current.rotationVelocity.y + 0.005 * tempSpeedMultiplier);
        coreGroup.rotation.x += stateRef.current.rotationVelocity.x;
        stateRef.current.rotationVelocity.x *= 0.94;
        stateRef.current.rotationVelocity.y *= 0.94;

        // Mouse Parallax Follow
        const targetRotX = stateRef.current.mouseTarget.y * 0.35;
        const targetRotY = stateRef.current.mouseTarget.x * 0.45;
        camera.position.x += (stateRef.current.mouseTarget.x * 0.8 - camera.position.x) * 0.04;
        camera.position.y += (stateRef.current.mouseTarget.y * 0.8 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
      }

      // Animate Neural Core inner elements
      if (neuralGroup.visible) {
        innerMesh.rotation.y += 0.02 * tempSpeedMultiplier;
        innerMesh.rotation.x -= 0.015 * tempSpeedMultiplier;

        ring1Mesh.rotation.z += 0.018 * tempSpeedMultiplier;
        ring1Mesh.rotation.x += 0.008;

        ring2Mesh.rotation.y -= 0.014 * tempSpeedMultiplier;
        ring2Mesh.rotation.z += 0.01;

        // Orbiting nodes position calculations
        nodeMeshes.forEach((node, i) => {
          const orbitAngle = elapsed * 1.2 * tempSpeedMultiplier + (i * Math.PI * 2) / nodeCount;
          const orbitRadius = 2.35;
          node.position.x = Math.cos(orbitAngle) * orbitRadius;
          node.position.y = Math.sin(orbitAngle) * Math.sin(elapsed * 0.5 + i) * 0.8;
          node.position.z = Math.sin(orbitAngle) * orbitRadius;
        });
      }

      // Animate Disc
      if (discGroup.visible) {
        discMesh.rotation.z += 0.012 * tempSpeedMultiplier;
        grooveMesh.rotation.z -= 0.018 * tempSpeedMultiplier;
        discPerimeterMesh.rotation.z += 0.008 * tempSpeedMultiplier;
      }

      // Animate Lattice
      if (latticeGroup.visible) {
        latticeMesh.rotation.y += 0.015 * tempSpeedMultiplier;
        latticeMesh.rotation.z -= 0.01 * tempSpeedMultiplier;
        latticeInnerMesh.rotation.x += 0.03 * tempSpeedMultiplier;
      }

      // Animate Particle Field + Pulse Shockwave
      particles.rotation.y += 0.001 * tempSpeedMultiplier;
      const positions = particleGeometry.attributes.position.array as Float32Array;

      // Handle shockwave expansion/contraction
      if (stateRef.current.isPulsing) {
        stateRef.current.pulseProgress -= delta * 1.8;
        if (stateRef.current.pulseProgress <= 0) {
          stateRef.current.pulseProgress = 0;
          stateRef.current.isPulsing = false;
        }
      }

      const pulseWave = Math.sin(stateRef.current.pulseProgress * Math.PI) * 1.8;

      for (let i = 0; i < particleCount; i++) {
        const ox = originalPositions[i * 3];
        const oy = originalPositions[i * 3 + 1];
        const oz = originalPositions[i * 3 + 2];

        // Slight breathing wave + pulse expansion
        const wave = Math.sin(elapsed * 1.5 + i * 0.1) * 0.05 * currentTemp;
        const expansionFactor = 1.0 + wave + pulseWave;

        positions[i * 3] = ox * expansionFactor;
        positions[i * 3 + 1] = oy * expansionFactor;
        positions[i * 3 + 2] = oz * expansionFactor;
      }
      particleGeometry.attributes.position.needsUpdate = true;

      // Telemetry calculations
      frameCounter++;
      const now = performance.now();
      if (now - lastFpsTime >= 500) {
        setFps(Math.round((frameCounter * 1000) / (now - lastFpsTime)));
        frameCounter = 0;
        lastFpsTime = now;
        setAngles({
          yaw: Math.round(((coreGroup.rotation.y % (Math.PI * 2)) * 180) / Math.PI),
          pitch: Math.round(((coreGroup.rotation.x % (Math.PI * 2)) * 180) / Math.PI),
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("dblclick", onDoubleClick);

      // Dispose Three.js objects
      icoGeometry.dispose();
      icoMaterial.dispose();
      icoWireMaterial.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      nodeMeshes.forEach((n) => {
        n.geometry.dispose();
      });
      discGeo.dispose();
      discMat.dispose();
      grooveGeo.dispose();
      grooveMat.dispose();
      discPerimeterGeo.dispose();
      discPerimeterMat.dispose();
      latticeGeo.dispose();
      latticeMat.dispose();
      latticeInnerGeo.dispose();
      latticeInnerMat.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();
    };
  }, [triggerPulse]);

  return (
    <div
      ref={containerRef}
      className="hero-3d-container"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "560px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: "24px",
      }}
    >
      {/* Three.js Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          cursor: isInteracting ? "grabbing" : "grab",
          touchAction: "none",
        }}
      />

      {/* Top Left: Oryzo-Style Monospace Telemetry HUD */}
      <div
        className="hud-telemetry"
        style={{
          position: "absolute",
          top: "1.2rem",
          left: "1.4rem",
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.72rem",
          color: "rgba(255, 237, 214, 0.75)",
          letterSpacing: "0.06em",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: "#10b981",
              boxShadow: "0 0 8px #10b981",
              display: "inline-block",
            }}
          />
          <span style={{ fontWeight: 600, color: "#ffedd6" }}>
            WEBGL 3D ORCHESTRATOR // READY
          </span>
        </div>
        <div style={{ opacity: 0.7 }}>FPS: {fps} | BUFFER: 1,200 NODES</div>
        <div style={{ opacity: 0.7 }}>
          PITCH: {angles.pitch}° | YAW: {angles.yaw}°
        </div>
        <div style={{ opacity: 0.7 }}>
          ENTROPY FLUX: {temperature.toFixed(2)}x
        </div>
      </div>

      {/* Top Right: Mode Selector Tabs (Oryzo-inspired pills) */}
      <div
        style={{
          position: "absolute",
          top: "1.2rem",
          right: "1.4rem",
          display: "flex",
          gap: "0.4rem",
          background: "rgba(10, 10, 18, 0.7)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 237, 214, 0.12)",
          borderRadius: "30px",
          padding: "0.25rem",
          zIndex: 10,
        }}
      >
        {(["neural", "disc", "lattice"] as SceneMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => {
              setSceneMode(mode);
              soundFx.playClick(900);
            }}
            style={{
              background:
                sceneMode === mode
                  ? "linear-gradient(135deg, rgba(255, 237, 214, 0.22), rgba(255, 157, 66, 0.18))"
                  : "transparent",
              border:
                sceneMode === mode
                  ? "1px solid rgba(255, 237, 214, 0.35)"
                  : "1px solid transparent",
              color: sceneMode === mode ? "#ffedd6" : "rgba(255, 255, 255, 0.55)",
              padding: "0.3rem 0.75rem",
              borderRadius: "20px",
              fontSize: "0.72rem",
              fontFamily: "var(--font-mono)",
              fontWeight: 600,
              cursor: "pointer",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              transition: "all 0.2s ease",
            }}
          >
            {mode === "neural" && "Neural"}
            {mode === "disc" && "Oryzo Disc"}
            {mode === "lattice" && "Lattice"}
          </button>
        ))}
      </div>

      {/* Bottom Center: Interactive Action Deck */}
      <div
        style={{
          position: "absolute",
          bottom: "1.2rem",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          background: "rgba(10, 10, 18, 0.78)",
          backdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 237, 214, 0.12)",
          borderRadius: "40px",
          padding: "0.35rem 0.8rem",
          zIndex: 10,
        }}
      >
        {/* Pulse Shockwave Button */}
        <button
          onClick={triggerPulse}
          title="Trigger a dimensional quantum energy pulse"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            background: "rgba(255, 157, 66, 0.15)",
            border: "1px solid rgba(255, 157, 66, 0.4)",
            color: "#ffedd6",
            padding: "0.4rem 0.85rem",
            borderRadius: "30px",
            fontSize: "0.75rem",
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.25s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255, 157, 66, 0.3)";
            e.currentTarget.style.borderColor = "rgba(255, 237, 214, 0.6)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 157, 66, 0.15)";
            e.currentTarget.style.borderColor = "rgba(255, 157, 66, 0.4)";
          }}
        >
          <Zap size={13} color="#ff9d42" />
          Pulse Wave
        </button>

        {/* Wireframe Toggle Button */}
        <button
          onClick={() => {
            setIsWireframe(!isWireframe);
            soundFx.playClick(750);
          }}
          title="Toggle geometric wireframe mode"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            background: isWireframe
              ? "rgba(34, 211, 238, 0.2)"
              : "rgba(255, 255, 255, 0.05)",
            border: isWireframe
              ? "1px solid rgba(34, 211, 238, 0.5)"
              : "1px solid rgba(255, 255, 255, 0.1)",
            color: isWireframe ? "#22d3ee" : "rgba(255, 255, 255, 0.7)",
            padding: "0.4rem 0.85rem",
            borderRadius: "30px",
            fontSize: "0.75rem",
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.25s ease",
          }}
        >
          <Eye size={13} />
          {isWireframe ? "Wireframe ON" : "Wireframe"}
        </button>

        {/* Drag Hint (Desktop) */}
        <div
          className="desktop-only"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            fontSize: "0.7rem",
            fontFamily: "var(--font-mono)",
            color: "rgba(255, 237, 214, 0.55)",
            paddingLeft: "0.3rem",
          }}
        >
          <Compass size={12} />
          <span>DRAG 3D TO ROTATE</span>
        </div>
      </div>
    </div>
  );
};
