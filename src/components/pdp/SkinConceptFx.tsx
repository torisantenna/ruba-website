"use client";

import type { OutcomeKey } from "@/content/pdp";

/**
 * Concept visuals for the whole-skin results (hydration / elasticity / texture), drawn over
 * explore-model.png in its own 540×367 viewBox so they scale with the photo. They illustrate the
 * idea of each benefit only — no text, numbers or measurement outlines — and are kept faint so
 * they never read as a measured area or a before/after change.
 *
 * Mounted per result (keyed by the parent), so the entrance animation plays once on selection and
 * then holds a static end state. Reduced motion shows the end state directly.
 */
const W = 540;
const H = 367;

// Face surface (forehead to chin, stopping short of the hand), with eyes and mouth cut out.
const FACE =
  "M118 0H336C334 40 326 80 318 118C313 160 306 200 290 236C272 276 252 300 228 307C196 312 160 298 136 272C116 248 106 212 104 176C102 130 106 60 118 0Z" +
  "M108 84C122 70 160 68 178 84C160 102 124 102 108 84Z" +
  "M232 80C248 66 286 64 304 78C288 96 250 98 232 80Z" +
  "M128 200C160 190 230 186 272 198C262 236 220 256 188 254C156 252 134 230 128 200Z";

const CSS = `
@keyframes rfx-fade{from{opacity:0}to{opacity:1}}
@keyframes rfx-ripple{from{opacity:.0;transform:scale(.6)}35%{opacity:.9}to{opacity:.55;transform:scale(1)}}
@keyframes rfx-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes rfx-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes rfx-settle{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
.rfx *{transform-box:fill-box;transform-origin:center}
.rfx-fade{animation:rfx-fade .9s ease-out both}
.rfx-ripple{animation:rfx-ripple 1.6s cubic-bezier(.22,.61,.36,1) both}
.rfx-draw{stroke-dasharray:1;animation:rfx-draw 1.4s cubic-bezier(.22,.61,.36,1) both}
.rfx-rise{animation:rfx-rise 1.4s cubic-bezier(.22,.61,.36,1) both}
.rfx-settle{transform-box:view-box;animation:rfx-settle 1.2s ease-out both}
@media (prefers-reduced-motion:reduce){.rfx *{animation:none!important;stroke-dashoffset:0!important}}
`;

const d = (s: number) => ({ animationDelay: `${s}s` });

function Hydration() {
  const c = "#C6DFE5";
  // Soft moisture glow on forehead and both cheeks, with a few thin ripples spreading out once.
  const spots: [number, number, number, number][] = [
    [226, 17, 62, 13],
    [278, 160, 34, 30],
    [128, 150, 28, 30],
  ];
  return (
    <>
      <defs>
        <radialGradient id="rfx-h">
          <stop offset="0" stopColor={c} stopOpacity=".55" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      {spots.map(([x, y, rx, ry], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={rx * 1.5} ry={ry * 1.5} fill="url(#rfx-h)" className="rfx-fade" style={d(i * 0.15)} />
          {[0.55, 0.8, 1.05].map((k, j) => (
            <ellipse
              key={j}
              cx={x}
              cy={y}
              rx={rx * k}
              ry={ry * k}
              fill="none"
              stroke={c}
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
              className="rfx-ripple"
              style={d(i * 0.15 + j * 0.22)}
            />
          ))}
        </g>
      ))}
    </>
  );
}

function Elasticity() {
  const c = "#E2C5A2";
  // Fine upward curves from the jawline toward the cheeks (both sides; the right side stops before the hand).
  const lines = [
    "M140 284C120 262 108 230 110 196C111 176 116 160 124 148",
    "M158 296C138 270 128 238 132 204C134 184 140 170 148 160",
    "M246 300C270 282 288 252 296 218C301 196 302 176 300 158",
    "M226 306C250 290 268 262 276 230C281 210 282 192 280 176",
  ];
  return (
    <>
      {lines.map((p, i) => (
        <g key={i} className="rfx-rise" style={d(i * 0.12)}>
          <path d={p} pathLength={1} fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeOpacity=".9" vectorEffect="non-scaling-stroke" className="rfx-draw" style={d(i * 0.12)} />
        </g>
      ))}
      {/* Small chevrons at the top of each curve hint at the lift direction. */}
      {[
        [124, 148],
        [148, 160],
        [300, 158],
        [280, 176],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x - 4} ${y + 5}L${x} ${y}L${x + 4} ${y + 5}`}
          fill="none"
          stroke={c}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="rfx-fade"
          style={d(1 + i * 0.12)}
        />
      ))}
    </>
  );
}

function Texture() {
  const c = "#E8D5C7";
  // A fine mesh with micro-dots across the skin surface that fades in and settles into place.
  return (
    <>
      <defs>
        <pattern id="rfx-t" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0H9M0 0V9" stroke={c} strokeWidth=".35" strokeOpacity=".75" />
          <circle cx="4.5" cy="4.5" r=".7" fill={c} />
        </pattern>
        <clipPath id="rfx-face">
          <path d={FACE} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g clipPath="url(#rfx-face)">
        <rect width={W} height={H} fill="url(#rfx-t)" opacity=".8" className="rfx-settle" />
      </g>
    </>
  );
}

export function SkinConceptFx({ kind }: { kind: OutcomeKey }) {
  const body = kind === "hydration" ? <Hydration /> : kind === "elasticity" ? <Elasticity /> : kind === "texture" ? <Texture /> : null;
  if (!body) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="rfx pointer-events-none absolute inset-0 size-full" aria-hidden>
      <style>{CSS}</style>
      {body}
    </svg>
  );
}
