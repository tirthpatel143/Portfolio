"use client";

import { useEffect, useRef } from "react";

/**
 * Animated neural-network backdrop for the hero.
 *
 * - Renders at the device pixel ratio (capped at 3) so lines stay razor sharp on
 *   Retina / 4K displays instead of being upscaled.
 * - Pauses when off-screen or when the tab is hidden.
 * - Draws a single static frame when the user prefers reduced motion.
 */

type Node = { x: number; y: number; layer: number; phase: number };
type Edge = { a: number; b: number };
type Pulse = { edge: number; t: number; speed: number; hue: string };

const COLORS = ["96, 165, 250", "45, 212, 191", "56, 189, 248"]; // blue, teal, sky

export default function NeuralBackground() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let pulses: Pulse[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    const mouse = { x: -9999, y: -9999 };

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // A layered network that sits mostly on the right half of the hero, fading left.
      const layers = width < 768 ? [4, 6, 6, 3] : [5, 8, 10, 8, 4];
      const left = width < 768 ? width * 0.08 : width * 0.42;
      const right = width * 0.96;
      const top = height * 0.14;
      const bottom = height * 0.9;

      nodes = [];
      edges = [];
      const layerStart: number[] = [];
      layers.forEach((count, li) => {
        layerStart.push(nodes.length);
        const x = left + ((right - left) * li) / (layers.length - 1);
        for (let i = 0; i < count; i++) {
          const y = top + ((bottom - top) * (i + 0.5)) / count;
          nodes.push({ x, y, layer: li, phase: Math.random() * Math.PI * 2 });
        }
      });
      for (let li = 0; li < layers.length - 1; li++) {
        for (let i = 0; i < layers[li]; i++) {
          for (let j = 0; j < layers[li + 1]; j++) {
            // sparse connectivity keeps it elegant rather than noisy
            if (Math.random() < 0.55) edges.push({ a: layerStart[li] + i, b: layerStart[li + 1] + j });
          }
        }
      }
      pulses = [];
    };

    const spawnPulse = () => {
      if (!edges.length) return;
      pulses.push({
        edge: Math.floor(Math.random() * edges.length),
        t: 0,
        speed: 0.004 + Math.random() * 0.006,
        hue: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // edges
      ctx.lineWidth = 1;
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const fade = Math.min(1, Math.max(0, (a.x - width * 0.3) / (width * 0.3)));
        ctx.strokeStyle = `rgba(148, 163, 184, ${0.07 * fade + 0.015})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // pulses travelling along edges (signal propagation)
      for (const p of pulses) {
        const e = edges[p.edge];
        const a = nodes[e.a];
        const b = nodes[e.b];
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const tailT = Math.max(0, p.t - 0.18);
        const tx = a.x + (b.x - a.x) * tailT;
        const ty = a.y + (b.y - a.y) * tailT;
        const grad = ctx.createLinearGradient(tx, ty, x, y);
        grad.addColorStop(0, `rgba(${p.hue}, 0)`);
        grad.addColorStop(1, `rgba(${p.hue}, 0.9)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${p.hue}, 1)`;
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // nodes
      for (const n of nodes) {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 180);
        const breathe = 0.5 + 0.5 * Math.sin(time / 1400 + n.phase);
        const fade = Math.min(1, Math.max(0.15, (n.x - width * 0.3) / (width * 0.25)));
        const r = 2.6 + breathe * 0.8 + near * 2.5;

        const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 5);
        glow.addColorStop(0, `rgba(96, 165, 250, ${(0.22 + near * 0.35) * fade})`);
        glow.addColorStop(1, "rgba(96, 165, 250, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(226, 232, 240, ${(0.55 + breathe * 0.3 + near * 0.3) * fade})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (time: number) => {
      if (!running) return;
      if (pulses.length < Math.min(36, edges.length / 6) && Math.random() < 0.25) spawnPulse();
      for (const p of pulses) p.t += p.speed;
      pulses = pulses.filter((p) => p.t < 1);
      draw(time);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    build();
    if (reduceMotion) {
      for (let i = 0; i < 20; i++) {
        spawnPulse();
        pulses[i].t = Math.random();
      }
      draw(0);
    } else {
      start();
    }

    const ro = new ResizeObserver(() => {
      build();
      if (reduceMotion) draw(0);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={wrapRef} className="hero-graphics" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
