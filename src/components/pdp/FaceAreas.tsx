"use client";

import { useState } from "react";
import type { OutcomeKey } from "@/content/pdp";

/**
 * Facial assessment overlay on explore-model.png, drawn in the image's own 540×367 coordinate
 * space (viewBox = image size; the image is object-cover in an aspect-[540/367] box), so areas,
 * connectors and labels scale together and stay on the face at every width.
 *
 * Only results tied to a named facial site get an area (eye, nasolabial, under-chin). Hydration,
 * elasticity and texture are whole-skin measures: no area is highlighted, the "Whole-face" badge
 * shows instead. Values come from the site's existing `outcomes` data — nothing is computed here.
 *
 * Style (reference, 2026-12-01): translucent tinted fill 25–35%, 1.25px dotted outline, 1px white
 * connector, 7px white anchor dot, white label (name Medium, value Bold, smaller %), no backgrounds.
 */
type Area = { id: string; label: string; tab: OutcomeKey; color: string; d: string; dot: [number, number]; labelY: number };

const AREAS: Area[] = [
  {
    id: "eye",
    label: "Eye Area",
    tab: "eye",
    color: "#A7B5E3",
    d: "M228 99C242 91 270 87 299 91C315 95 322 105 318 116C301 126 263 128 241 122C228 117 222 107 228 99Z",
    dot: [280, 110],
    labelY: 110,
  },
  {
    id: "nasolabial",
    label: "Nasolabial Area",
    tab: "smile",
    color: "#A9D6C6",
    d: "M160 147C151 162 146 184 149 204C151 214 160 219 166 210C165 193 166 173 172 157C171 148 165 143 160 147Z",
    dot: [158, 180],
    labelY: 180,
  },
  {
    id: "underchin",
    label: "Under-Chin Area",
    tab: "chin",
    color: "#D5A5A0",
    d: "M188 306C206 314 240 316 262 306C266 318 258 332 240 338C220 343 200 338 190 328C184 320 184 312 188 306Z",
    dot: [228, 324],
    labelY: 318,
  },
];

const W = 540;
const H = 367;
/** Left edge of the label column, in image units (right of the face, as in the reference). */
const LABEL_X = 382;

/** Results measured on the skin as a whole (no specific facial site in the study data). */
const WHOLE_FACE: OutcomeKey[] = ["hydration", "elasticity", "texture"];

type Outcome = { key: OutcomeKey; value: number; sign: string };

export function FaceAreas({
  active,
  onSelect,
  outcomes,
  t,
}: {
  active: OutcomeKey;
  onSelect: (k: OutcomeKey) => void;
  outcomes: readonly Outcome[];
  t: (s: string) => string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  // One shared selection (the modal's `active`): only the area that matches it is rendered at all.
  // Whole-skin results (hydration/elasticity/texture) render no area, so the photo stays clean.
  const shown = AREAS.filter((a) => a.tab === active);
  const selected = shown[0]?.id;

  return (
    <div className="absolute inset-0 [container-type:inline-size]">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        {shown.map((a) => {
          const on = a.id === selected || a.id === hover;
          const dim = !!selected && !on;
          return (
            <g key={a.id} className="cursor-pointer" onPointerEnter={() => setHover(a.id)} onPointerLeave={() => setHover(null)} onClick={() => onSelect(a.tab)}>
              <path
                d={a.d}
                fill={a.color}
                fillOpacity={on ? 0.35 : 0.25}
                stroke={a.color}
                strokeOpacity={on ? 1 : dim ? 0.6 : 0.85}
                strokeWidth={1.25}
                strokeDasharray="1.25 2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="transition-[fill-opacity,stroke-opacity] duration-300"
              />
              <line x1={a.dot[0]} y1={a.dot[1]} x2={LABEL_X - 6} y2={a.dot[1]} stroke="#fff" strokeOpacity={on ? 1 : dim ? 0.45 : 0.85} className="transition-[stroke-opacity] duration-300" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <circle cx={a.dot[0]} cy={a.dot[1]} r={3.5} fill="#fff" fillOpacity={dim ? 0.6 : 1} className="transition-[fill-opacity] duration-300" />
            </g>
          );
        })}
      </svg>

      {shown.map((a) => {
        const o = outcomes.find((x) => x.key === a.tab);
        const isSel = a.id === selected;
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => onSelect(a.tab)}
            onPointerEnter={() => setHover(a.id)}
            onPointerLeave={() => setHover(null)}
            aria-pressed={isSel}
            aria-controls={`explore-${a.tab}`}
            style={{ left: `${(LABEL_X / W) * 100}%`, top: `${(a.labelY / H) * 100}%` }}
            className={`absolute flex -translate-y-1/2 flex-col items-start text-left leading-none text-white transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-white ${
              selected && !isSel && hover !== a.id ? "opacity-60" : "opacity-100"
            }`}
          >
            <span className="whitespace-nowrap text-[max(9px,2.3cqw)] font-medium">{t(a.label)}</span>
            {o ? (
              <span className="mt-[0.15em] whitespace-nowrap text-[max(14px,5cqw)] font-bold tracking-[-0.01em]">
                {o.sign}
                {o.value}
                <span className="text-[0.62em]">%</span>
              </span>
            ) : null}
          </button>
        );
      })}

      {/* Whole-skin results: no facial site is highlighted. */}
      <p
        aria-live="polite"
        className={`absolute bottom-3 left-3 rounded-full bg-[linear-gradient(135deg,#a77a5c_0%,#5c3520_100%)] px-3 py-1.5 text-[11px] font-medium leading-none text-white transition-opacity duration-300 md:text-[12px] ${
          WHOLE_FACE.includes(active) ? "opacity-100" : "opacity-0"
        }`}
      >
        {t("Whole-face skin assessment")}
      </p>
    </div>
  );
}
