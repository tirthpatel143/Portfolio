"use client";

import type { ReactNode } from "react";

/**
 * Vector cover art for each project card.
 * Pure SVG, so it stays razor sharp at any size / pixel density (incl. 4K),
 * and uses the site's navy / blue / teal palette instead of raster stock art.
 */

export type CoverVariant = "rag" | "seo" | "forecast" | "analytics" | "voice";

export function coverFor(title: string): CoverVariant {
  const t = title.toLowerCase();
  if (t.includes("rag") || t.includes("chat")) return "rag";
  if (t.includes("seo")) return "seo";
  if (t.includes("forecast") || t.includes("time series")) return "forecast";
  if (t.includes("analytics") || t.includes("dashboard")) return "analytics";
  return "voice";
}

const MONO = "var(--font-mono), ui-monospace, monospace";

function Frame({ id, accent, children }: { id: string; accent: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="project-cover-svg" role="img">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f1a33" />
          <stop offset="100%" stopColor="#0a0f1c" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="75%" cy="20%" r="70%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="rgba(148,163,184,0.07)" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}-bg)`} />
      <rect width="320" height="200" fill={`url(#${id}-grid)`} />
      <rect width="320" height="200" fill={`url(#${id}-glow)`} />
      {children}
    </svg>
  );
}

function RagCover({ accent }: { accent: string }) {
  return (
    <Frame id="cv-rag" accent={accent}>
      {/* chat window */}
      <rect x="24" y="22" width="190" height="156" rx="12" fill="#0d1526" stroke="rgba(148,163,184,0.16)" />
      <rect x="24" y="22" width="190" height="26" rx="12" fill="#111c33" />
      <rect x="24" y="36" width="190" height="12" fill="#111c33" />
      <circle cx="40" cy="35" r="5" fill={accent} />
      <text x="51" y="38.5" fontFamily={MONO} fontSize="8" fill="#cbd5e1">Yoga assistant</text>
      <circle cx="198" cy="35" r="3" fill="#22c55e" />
      {/* user bubble */}
      <rect x="104" y="58" width="98" height="20" rx="9" fill="#2563eb" />
      <text x="113" y="71" fontFamily={MONO} fontSize="7.5" fill="#fff">Mat for beginners?</text>
      {/* bot bubble with product cards */}
      <rect x="36" y="86" width="150" height="80" rx="10" fill="#14203a" stroke="rgba(148,163,184,0.12)" />
      <rect x="46" y="96" width="70" height="4" rx="2" fill="#94a3b8" opacity="0.7" />
      <rect x="46" y="104" width="52" height="4" rx="2" fill="#94a3b8" opacity="0.45" />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${46 + i * 68} 114)`}>
          <rect width="62" height="44" rx="7" fill="#0d1526" stroke={i === 0 ? accent : "rgba(148,163,184,0.15)"} />
          <rect x="6" y="6" width="22" height="22" rx="5" fill={i === 0 ? accent : "#38bdf8"} opacity="0.85" />
          <rect x="32" y="9" width="24" height="3.5" rx="1.75" fill="#e2e8f0" opacity="0.8" />
          <rect x="32" y="16" width="18" height="3.5" rx="1.75" fill="#94a3b8" opacity="0.5" />
          <rect x="6" y="33" width="30" height="4" rx="2" fill="#22c55e" opacity="0.75" />
        </g>
      ))}
      {/* vector DB + retrieval links */}
      <g className="cover-pulse">
        <path d="M232 70 L214 110" stroke={accent} strokeWidth="1" strokeDasharray="3 3" className="cover-flow" />
        <path d="M232 120 L188 128" stroke={accent} strokeWidth="1" strokeDasharray="3 3" className="cover-flow" />
      </g>
      <g transform="translate(236 52)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${i * 22})`}>
            <ellipse cx="30" cy="8" rx="30" ry="8" fill="#13213d" stroke={accent} strokeOpacity="0.6" />
            <path d="M0 8v12c0 4.4 13.4 8 30 8s30-3.6 30-8V8" fill="#101b33" stroke={accent} strokeOpacity="0.6" />
          </g>
        ))}
        <ellipse cx="30" cy="8" rx="30" ry="8" fill="#16274a" stroke={accent} />
        <text x="30" y="92" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#94a3b8">Qdrant</text>
      </g>
      <g transform="translate(232 160)">
        <rect width="64" height="18" rx="9" fill="rgba(34,197,94,0.12)" stroke="rgba(34,197,94,0.4)" />
        <text x="32" y="12" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#86efac">✓ grounded</text>
      </g>
    </Frame>
  );
}

function SeoCover({ accent }: { accent: string }) {
  const gauges = [
    { v: 98, l: "SEO" },
    { v: 95, l: "Perf" },
    { v: 100, l: "A11y" },
  ];
  return (
    <Frame id="cv-seo" accent={accent}>
      <rect x="22" y="20" width="276" height="160" rx="12" fill="#0d1526" stroke="rgba(148,163,184,0.16)" />
      <rect x="22" y="20" width="276" height="24" rx="12" fill="#111c33" />
      <rect x="22" y="34" width="276" height="10" fill="#111c33" />
      {["#ef4444", "#f59e0b", "#22c55e"].map((c, i) => <circle key={c} cx={36 + i * 10} cy="32" r="3" fill={c} />)}
      <rect x="76" y="26" width="160" height="12" rx="6" fill="#0a0f1c" />
      <text x="84" y="34.5" fontFamily={MONO} fontSize="7" fill="#64748b">https://site.com/audit</text>
      {gauges.map((g, i) => {
        const r = 22;
        const c = 2 * Math.PI * r;
        return (
          <g key={g.l} transform={`translate(${70 + i * 90} 92)`}>
            <circle r={r} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="5" />
            <circle
              r={r}
              fill="none"
              stroke={g.v >= 98 ? "#22c55e" : accent}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${(c * g.v) / 100} ${c}`}
              transform="rotate(-90)"
            />
            <text y="4" textAnchor="middle" fontFamily={MONO} fontSize="12" fontWeight="700" fill="#f1f5f9">{g.v}</text>
            <text y="38" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#94a3b8">{g.l}</text>
          </g>
        );
      })}
      {/* agent pipeline */}
      {["crawl", "audit", "fix", "PR"].map((s, i) => (
        <g key={s} transform={`translate(${46 + i * 66} 150)`}>
          {i < 3 && <path d="M44 9 H66" stroke={accent} strokeDasharray="3 3" className="cover-flow" />}
          <rect width="44" height="18" rx="9" fill="#14203a" stroke={i === 3 ? "#22c55e" : accent} strokeOpacity="0.7" />
          <text x="22" y="12" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#e2e8f0">{s}</text>
        </g>
      ))}
    </Frame>
  );
}

function ForecastCover({ accent }: { accent: string }) {
  const hist = "M24 132 L44 120 L64 126 L84 104 L104 110 L124 92 L144 98 L164 80 L184 86";
  const fc = "M184 86 L204 74 L224 78 L244 62 L264 66 L292 50";
  const band = "M184 86 L204 64 L224 64 L244 44 L264 44 L292 26 L292 74 L264 88 L244 82 L224 94 L204 86 Z";
  const candles = [
    [34, 128, 116, 136, 1], [54, 122, 118, 130, 0], [74, 116, 104, 124, 1], [94, 108, 100, 116, 1],
    [114, 100, 92, 112, 0], [134, 96, 88, 104, 1], [154, 90, 80, 98, 1], [174, 84, 78, 92, 0],
  ];
  return (
    <Frame id="cv-fc" accent={accent}>
      <defs>
        <linearGradient id="cv-fc-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[50, 80, 110, 140].map((y) => (
        <line key={y} x1="20" x2="300" y1={y} y2={y} stroke="rgba(148,163,184,0.1)" strokeDasharray="2 4" />
      ))}
      <text x="22" y="28" fontFamily={MONO} fontSize="8" fill="#cbd5e1">AAPL · next 7d</text>
      <g transform="translate(210 18)">
        <rect width="88" height="16" rx="8" fill="rgba(34,197,94,0.12)" stroke="rgba(34,197,94,0.35)" />
        <text x="44" y="11" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#86efac">▲ +4.2% forecast</text>
      </g>
      {candles.map(([x, o, h, l, up], i) => (
        <g key={i} opacity="0.55">
          <line x1={x} x2={x} y1={h} y2={l} stroke={up ? "#2dd4bf" : "#f87171"} />
          <rect x={x - 3} y={Math.min(o, h + 4)} width="6" height="8" rx="1" fill={up ? "#2dd4bf" : "#f87171"} />
        </g>
      ))}
      <path d={`${hist} L184 160 L24 160 Z`} fill="url(#cv-fc-area)" />
      <path d={band} fill={accent} opacity="0.14" />
      <path d={hist} fill="none" stroke="#60a5fa" strokeWidth="2.2" strokeLinejoin="round" />
      <path d={fc} fill="none" stroke={accent} strokeWidth="2.2" strokeDasharray="5 4" strokeLinejoin="round" className="cover-flow" />
      <line x1="184" x2="184" y1="40" y2="160" stroke="rgba(148,163,184,0.35)" strokeDasharray="2 3" />
      <circle cx="184" cy="86" r="4" fill="#0a0f1c" stroke="#60a5fa" strokeWidth="2" />
      <circle cx="292" cy="50" r="4" fill={accent} className="cover-pulse" />
      <g transform="translate(24 172)" fontFamily={MONO} fontSize="7.5">
        <rect width="10" height="3" y="-4" rx="1.5" fill="#60a5fa" />
        <text x="14" fill="#94a3b8">history</text>
        <rect x="64" width="10" height="3" y="-4" rx="1.5" fill={accent} />
        <text x="78" fill="#94a3b8">LSTM + Prophet</text>
        <rect x="160" width="10" height="6" y="-5.5" rx="1.5" fill={accent} opacity="0.3" />
        <text x="174" fill="#94a3b8">95% CI</text>
      </g>
    </Frame>
  );
}

function AnalyticsCover({ accent }: { accent: string }) {
  const bars = [38, 52, 44, 70, 58, 86, 74];
  return (
    <Frame id="cv-an" accent={accent}>
      {[
        { l: "Reach", v: "128K", d: "+12%" },
        { l: "Engage", v: "8.4%", d: "+3%" },
        { l: "Posts", v: "342", d: "+28" },
      ].map((k, i) => (
        <g key={k.l} transform={`translate(${22 + i * 94} 20)`}>
          <rect width="86" height="44" rx="9" fill="#0d1526" stroke="rgba(148,163,184,0.14)" />
          <text x="10" y="15" fontFamily={MONO} fontSize="7" fill="#64748b">{k.l}</text>
          <text x="10" y="33" fontFamily={MONO} fontSize="13" fontWeight="700" fill="#f1f5f9">{k.v}</text>
          <text x="76" y="33" textAnchor="end" fontFamily={MONO} fontSize="7" fill="#4ade80">{k.d}</text>
        </g>
      ))}
      <rect x="22" y="74" width="180" height="106" rx="10" fill="#0d1526" stroke="rgba(148,163,184,0.14)" />
      <text x="32" y="90" fontFamily={MONO} fontSize="7.5" fill="#94a3b8">Weekly engagement</text>
      {bars.map((h, i) => (
        <rect
          key={i}
          x={36 + i * 23}
          y={170 - h}
          width="14"
          height={h}
          rx="3"
          fill={i === 5 ? accent : "#3b82f6"}
          opacity={i === 5 ? 1 : 0.55}
          className="cover-bar"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
      <rect x="210" y="74" width="88" height="106" rx="10" fill="#0d1526" stroke="rgba(148,163,184,0.14)" />
      <g transform="translate(254 120)">
        {[
          { p: 0.42, c: "#3b82f6", o: 0 },
          { p: 0.28, c: accent, o: 0.42 },
          { p: 0.18, c: "#38bdf8", o: 0.7 },
          { p: 0.12, c: "#f59e0b", o: 0.88 },
        ].map((s, si) => {
          const r = 24;
          const c = 2 * Math.PI * r;
          return (
            <circle
              key={si}
              r={r}
              fill="none"
              stroke={s.c}
              strokeWidth="9"
              strokeDasharray={`${c * s.p - 1.5} ${c}`}
              strokeDashoffset={-c * s.o}
              transform="rotate(-90)"
            />
          );
        })}
        <text y="3" textAnchor="middle" fontFamily={MONO} fontSize="8" fontWeight="700" fill="#f1f5f9">4 nets</text>
      </g>
      <text x="254" y="168" textAnchor="middle" fontFamily={MONO} fontSize="7" fill="#64748b">by platform</text>
    </Frame>
  );
}

function VoiceCover({ accent }: { accent: string }) {
  const bars = [6, 14, 24, 16, 34, 22, 44, 30, 52, 30, 44, 22, 34, 16, 24, 14, 6];
  return (
    <Frame id="cv-vo" accent={accent}>
      {[56, 42, 30].map((r, i) => (
        <circle key={r} cx="160" cy="88" r={r} fill="none" stroke={accent} strokeOpacity={0.12 + i * 0.1} className="cover-ring" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <circle cx="160" cy="88" r="20" fill={accent} />
      <g transform="translate(152 76)" fill="none" stroke="#0a0f1c" strokeWidth="2.2" strokeLinecap="round">
        <rect x="4" y="0" width="8" height="14" rx="4" fill="#0a0f1c" />
        <path d="M0 10a8 8 0 0 0 16 0M8 18v5" />
      </g>
      {bars.map((h, i) => (
        <g key={i}>
          <rect x={22 + i * 5.4} y={88 - h / 2} width="3" height={h} rx="1.5" fill="#60a5fa" opacity="0.8" className="cover-wave" style={{ animationDelay: `${i * 0.08}s` }} />
          <rect x={246 + i * 3.4} y={88 - h / 3} width="2" height={(h * 2) / 3} rx="1" fill={accent} opacity="0.7" className="cover-wave" style={{ animationDelay: `${i * 0.08 + 0.3}s` }} />
        </g>
      ))}
      <g transform="translate(64 150)">
        <rect width="192" height="24" rx="12" fill="#0d1526" stroke="rgba(148,163,184,0.16)" />
        <circle cx="14" cy="12" r="3.5" fill="#ef4444" className="cover-pulse" />
        <text x="26" y="15.5" fontFamily={MONO} fontSize="8" fill="#e2e8f0">“open VS Code and run tests”</text>
      </g>
      <text x="160" y="28" textAnchor="middle" fontFamily={MONO} fontSize="7.5" fill="#64748b">offline · 80ms dispatch</text>
    </Frame>
  );
}

export default function ProjectCover({ variant, accent }: { variant: CoverVariant; accent: string }) {
  switch (variant) {
    case "rag":
      return <RagCover accent={accent} />;
    case "seo":
      return <SeoCover accent={accent} />;
    case "forecast":
      return <ForecastCover accent={accent} />;
    case "analytics":
      return <AnalyticsCover accent={accent} />;
    default:
      return <VoiceCover accent={accent} />;
  }
}
