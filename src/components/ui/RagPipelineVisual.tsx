"use client";

import { useMemo } from "react";
import { MessageSquare, Cpu, Database, Layers, Sparkles } from "lucide-react";

type Props = {
  /** 0–100, how far the current answer has been "resolved" */
  progress: number;
  status: "idle" | "solving" | "done";
  color: string;
  /** changes whenever a new question is selected, used to reshuffle the vector cloud */
  seedKey: string;
};

// Geometry lives in a fixed 480x220 space; the wrapper keeps the same aspect ratio,
// so SVG strokes and the HTML nodes positioned in % always line up.
const W = 480;
const H = 220;
const STAGES = [
  { id: "query", label: "Query", icon: MessageSquare, x: 48, y: 70 },
  { id: "embed", label: "Embed", icon: Cpu, x: 144, y: 70 },
  { id: "retrieve", label: "Retrieve", icon: Database, x: 240, y: 70 },
  { id: "rerank", label: "Rerank", icon: Layers, x: 336, y: 70 },
  { id: "generate", label: "Generate", icon: Sparkles, x: 432, y: 70 },
];
const PATH = `M ${STAGES[0].x} ${STAGES[0].y} ` + STAGES.slice(1).map((s) => `L ${s.x} ${s.y}`).join(" ");
const PATH_LEN = STAGES[STAGES.length - 1].x - STAGES[0].x;

function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export default function RagPipelineVisual({ progress, status, color, seedKey }: Props) {
  const p = status === "done" ? 100 : Math.max(0, Math.min(100, progress));
  // index of the stage currently being worked on (5 = all complete)
  const stageIdx = status === "done" ? STAGES.length : Math.min(STAGES.length - 1, Math.floor((p / 100) * STAGES.length));

  // Vector space: a cloud of embedded chunks below the pipeline; top-k get "retrieved".
  const { points, topK } = useMemo(() => {
    const rnd = seeded(seedKey);
    const pts = Array.from({ length: 46 }, (_, i) => ({
      x: 110 + rnd() * 260,
      y: 128 + rnd() * 78,
      r: 1.2 + rnd() * 1.6,
      d: (rnd() * 3).toFixed(2),
      i,
    }));
    const k = [...pts].sort(() => rnd() - 0.5).slice(0, 5).map((q) => q.i);
    return { points: pts, topK: new Set(k) };
  }, [seedKey]);

  const retrieving = stageIdx >= 2;
  const retrieveNode = STAGES[2];

  return (
    <div className="rag-viz" style={{ ["--rag" as string]: color }}>
      <div className="rag-viz-head">
        <span className="rag-viz-title">
          <span className={`rag-viz-dot ${status}`} />
          RAG PIPELINE
        </span>
        <span className="rag-viz-state">
          {status === "done" ? "ANSWER GROUNDED" : status === "solving" ? `RESOLVING · ${Math.round(p)}%` : "IDLE"}
        </span>
      </div>

      <div className="rag-viz-stage">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="ragFill" gradientUnits="userSpaceOnUse" x1={STAGES[0].x} x2={STAGES[4].x} y1="0" y2="0">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
            <filter id="ragGlow" filterUnits="userSpaceOnUse" x="0" y="40" width={W} height="60">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* vector space frame */}
          <rect x="100" y="120" width="280" height="94" rx="10" className="rag-space" />
          <text x="110" y="134" className="rag-space-label">vector space · 1536-d (projected)</text>

          {/* retrieval beams from the top-k chunks up to the Retrieve stage */}
          {points
            .filter((pt) => topK.has(pt.i))
            .map((pt) => (
              <line
                key={`beam-${pt.i}`}
                x1={pt.x}
                y1={pt.y}
                x2={retrieveNode.x}
                y2={retrieveNode.y + 18}
                className="rag-beam"
                style={{ opacity: retrieving ? 0.55 : 0 }}
              />
            ))}

          {/* embedded chunks */}
          {points.map((pt) => {
            const hit = retrieving && topK.has(pt.i);
            return (
              <circle
                key={pt.i}
                cx={pt.x}
                cy={pt.y}
                r={hit ? pt.r + 1.6 : pt.r}
                className={hit ? "rag-pt hit" : "rag-pt"}
                style={{ animationDelay: `${pt.d}s` }}
              />
            );
          })}

          {/* pipeline track, progress fill and glow */}
          <path d={PATH} className="rag-track" />
          <path
            d={PATH}
            stroke="url(#ragFill)"
            strokeWidth="6"
            fill="none"
            opacity="0.45"
            filter="url(#ragGlow)"
            strokeDasharray={PATH_LEN}
            strokeDashoffset={PATH_LEN * (1 - p / 100)}
            style={{ transition: "stroke-dashoffset .45s ease" }}
          />
          <path
            d={PATH}
            stroke="url(#ragFill)"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={PATH_LEN}
            strokeDashoffset={PATH_LEN * (1 - p / 100)}
            style={{ transition: "stroke-dashoffset .45s ease" }}
          />
          <path id="ragPath" d={PATH} fill="none" stroke="none" />

          {/* data packets */}
          {[0, 1, 2].map((i) => (
            <circle key={i} r="2.6" className="rag-packet">
              <animateMotion dur={status === "solving" ? "1.6s" : "3.2s"} begin={`${i * 0.55}s`} repeatCount="indefinite">
                <mpath href="#ragPath" />
              </animateMotion>
            </circle>
          ))}
        </svg>

        {/* stage nodes (HTML, positioned in the same 480x220 space) */}
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const state = i < stageIdx ? "done" : i === stageIdx && status !== "done" ? "active" : status === "done" ? "done" : "pending";
          return (
            <div
              key={s.id}
              className={`rag-node ${state}`}
              style={{ left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%` }}
            >
              {state === "active" && <span className="rag-node-ring" />}
              <Icon size={15} />
              <span className="rag-node-label">{s.label}</span>
            </div>
          );
        })}
      </div>

      <div className="rag-viz-foot">
        <span>top_k <b>5</b></span>
        <span>similarity <b>{status === "done" ? "0.92" : "—"}</b></span>
        <span>tokens <b>{status === "done" ? "412" : Math.round(p * 3.4)}</b></span>
        <span>grounded <b style={{ color: status === "done" ? "#4ade80" : undefined }}>{status === "done" ? "yes" : "…"}</b></span>
      </div>
    </div>
  );
}
