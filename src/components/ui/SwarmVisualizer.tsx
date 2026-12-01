"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

export type SwarmNode = {
  id: string;
  label: string;
  /** position in a 0–100 coordinate space (percent of width / height) */
  x: number;
  y: number;
  color: string;
  icon: ReactNode;
  hub?: boolean;
};

type Props = {
  nodes: SwarmNode[];
  activeId: string;
  onSelect: (id: string) => void;
  /** auto-cycle through agents until the user interacts */
  autoCycleMs?: number;
};

/**
 * Hub-and-spoke agent swarm visual.
 * All geometry is computed in real pixels from a ResizeObserver, so the SVG links,
 * travelling packets and HTML nodes always line up at any size / pixel density.
 */
export default function SwarmVisualizer({ nodes, activeId, onSelect, autoCycleMs = 3600 }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [userTookOver, setUserTookOver] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Gentle auto-tour of the agents so the panel feels alive on first view.
  useEffect(() => {
    if (userTookOver || !autoCycleMs) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const order = nodes.map((n) => n.id);
    const t = setInterval(() => {
      const i = order.indexOf(activeId);
      onSelect(order[(i + 1) % order.length]);
    }, autoCycleMs);
    return () => clearInterval(t);
  }, [activeId, autoCycleMs, nodes, onSelect, userTookOver]);

  const hub = nodes.find((n) => n.hub) ?? nodes[0];
  const spokes = nodes.filter((n) => n.id !== hub.id);
  const px = (n: SwarmNode) => ({ x: (n.x / 100) * size.w, y: (n.y / 100) * size.h });
  const H = px(hub);
  const ready = size.w > 0;

  // Quadratic curve from hub to spoke, bowed perpendicular to the straight line.
  const curve = (n: SwarmNode, i: number) => {
    const P = px(n);
    const mx = (H.x + P.x) / 2;
    const my = (H.y + P.y) / 2;
    const dx = P.x - H.x;
    const dy = P.y - H.y;
    const len = Math.hypot(dx, dy) || 1;
    const bow = (i % 2 === 0 ? 1 : -1) * len * 0.18;
    const cx = mx + (-dy / len) * bow;
    const cy = my + (dx / len) * bow;
    return `M ${H.x} ${H.y} Q ${cx} ${cy} ${P.x} ${P.y}`;
  };

  const orbitR = Math.min(size.w, size.h) * 0.2;

  return (
    <div
      ref={wrapRef}
      className="swarm-viz"
      onPointerDown={() => setUserTookOver(true)}
    >
      {ready && (
        <svg className="swarm-viz-svg" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
          <defs>
            <radialGradient id="swarmHubGlow">
              <stop offset="0%" stopColor={hub.color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={hub.color} stopOpacity="0" />
            </radialGradient>
            <filter id="swarmBlur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* hub aura + rotating orbit rings */}
          <circle cx={H.x} cy={H.y} r={orbitR * 1.6} fill="url(#swarmHubGlow)" />
          <g className="swarm-orbit" style={{ transformOrigin: `${H.x}px ${H.y}px` }}>
            <circle cx={H.x} cy={H.y} r={orbitR} fill="none" stroke="rgba(148,163,184,0.18)" strokeDasharray="2 6" />
            <circle cx={H.x + orbitR} cy={H.y} r="2.5" fill={hub.color} />
          </g>
          <g className="swarm-orbit reverse" style={{ transformOrigin: `${H.x}px ${H.y}px` }}>
            <circle cx={H.x} cy={H.y} r={orbitR * 1.45} fill="none" stroke="rgba(148,163,184,0.1)" strokeDasharray="1 10" />
            <circle cx={H.x} cy={H.y - orbitR * 1.45} r="2" fill="#2dd4bf" />
          </g>

          {spokes.map((n, i) => {
            const d = curve(n, i);
            const id = `swarm-link-${n.id}`;
            const active = activeId === n.id || activeId === hub.id;
            return (
              <g key={n.id}>
                {/* base link */}
                <path id={id} d={d} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="1.25" />
                {/* glow + flowing dashes when active */}
                <path
                  d={d}
                  fill="none"
                  stroke={n.color}
                  strokeWidth={active ? 3 : 0}
                  opacity={active ? 0.35 : 0}
                  filter="url(#swarmBlur)"
                  style={{ transition: "opacity .5s, stroke-width .5s" }}
                />
                <path
                  d={d}
                  fill="none"
                  stroke={n.color}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="swarm-flow"
                  opacity={active ? 0.95 : 0.28}
                  style={{ transition: "opacity .5s", animationDuration: `${1.6 + i * 0.25}s` }}
                />
                {/* request packet: hub -> agent */}
                <circle r={active ? 3.2 : 2.2} fill={n.color}>
                  <animateMotion dur={`${2.4 + i * 0.3}s`} repeatCount="indefinite" begin={`${i * 0.4}s`}>
                    <mpath href={`#${id}`} />
                  </animateMotion>
                </circle>
                {/* response packet: agent -> hub */}
                <circle r="1.8" fill="#e2e8f0" opacity={active ? 0.9 : 0.4}>
                  <animateMotion
                    dur={`${2.8 + i * 0.3}s`}
                    repeatCount="indefinite"
                    begin={`${1.2 + i * 0.4}s`}
                    keyPoints="1;0"
                    keyTimes="0;1"
                    calcMode="linear"
                  >
                    <mpath href={`#${id}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
        </svg>
      )}

      {/* nodes */}
      {ready &&
        nodes.map((n) => {
          const P = px(n);
          const selected = activeId === n.id;
          const d = n.hub ? 52 : 40;
          return (
            <motion.button
              key={n.id}
              type="button"
              onClick={() => {
                setUserTookOver(true);
                onSelect(n.id);
              }}
              className={`swarm-viz-node ${selected ? "selected" : ""} ${n.hub ? "hub" : ""}`}
              style={{
                left: P.x,
                top: P.y,
                width: d,
                height: d,
                ["--node" as string]: n.color,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: selected ? 1.12 : 1, opacity: 1 }}
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              aria-label={`Inspect ${n.label}`}
              aria-pressed={selected}
            >
              {selected && <span className="swarm-viz-ripple" />}
              {selected && <span className="swarm-viz-ripple delay" />}
              <span className="swarm-viz-icon">{n.icon}</span>
              <span className="swarm-viz-label">{n.label}</span>
            </motion.button>
          );
        })}

      <div className="swarm-viz-status">
        <span className="status-dot" style={{ width: 6, height: 6 }} />
        Live swarm · {nodes.length - 1} agents online
      </div>
    </div>
  );
}
