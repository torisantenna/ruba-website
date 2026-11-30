"use client";

import { useState } from "react";
import type { OutcomeKey } from "@/content/pdp";

/**
 * Facial care areas drawn over explore-model.png in the image's own 540×367 coordinate space
 * (viewBox = image size, image is object-cover in an aspect-[540/367] box), so paths and labels
 * scale with the image and never drift off the face. Paths follow this model's contours.
 *
 * Only results with a named facial site in the existing clinical popup get an area (eye,
 * nasolabial, under-chin). Hydration, elasticity and texture are whole-skin measures, so they
 * highlight no single area and show a "whole-face" note instead. No numbers are changed.
 */
type Area = { id: string; label: string; tab: OutcomeKey; d: string; dot: [number, number]; side: "l" | "r" };

const AREAS: Area[] = [
  {
    id: "eye",
    label: "Eye Area",
    tab: "eye",
    d: "M228 99C242 91 270 87 299 91C315 95 322 105 318 116C301 126 263 128 241 122C228 117 222 107 228 99Z",
    dot: [272, 112],
    side: "r",
  },
  {
    id: "nasolabial",
    label: "Nasolabial Area",
    tab: "smile",
    d: "M158 150C150 166 146 186 150 205C153 214 160 216 164 208C162 192 164 172 170 156C168 148 162 145 158 150Z",
    dot: [157, 182],
    side: "l",
  },
  {
    id: "underchin",
    label: "Under-Chin Area",
    tab: "chin",
    d: "M188 306C206 314 240 316 262 306C266 318 258 332 240 338C220 343 200 338 190 328C184 320 184 312 188 306Z",
    dot: [226, 324],
    side: "r",
  },
];

/** Results measured on the skin as a whole (no specific facial site in the study data). */
const WHOLE_FACE: OutcomeKey[] = ["hydration", "elasticity", "texture"];

const W = 540;
const H = 367;

export function FaceAreas({ active, onSelect, t }: { active: OutcomeKey; onSelect: (k: OutcomeKey) => void; t: (s: string) => string }) {
  const [hover, setHover] = useState<string | null>(null);
  const selected = AREAS.find((a) => a.tab === active)?.id;

  return (
    <div className="absolute inset-0">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id="face-sel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFD0A5" />
            <stop offset="1" stopColor="#E9A77C" />
          </linearGradient>
          <filter id="face-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {AREAS.map((a) => {
          const sel = a.id === selected;
          const hov = a.id === hover && !sel;
          return (
            <g key={a.id} className="cursor-pointer" onPointerEnter={() => setHover(a.id)} onPointerLeave={() => setHover(null)} onClick={() => onSelect(a.tab)}>
              {/* selected: peach fill ~35% + soft glow; hover: lighter fill only. 300ms fades. */}
              <path d={a.d} fill="url(#face-sel)" filter="url(#face-glow)" className={`transition-opacity duration-300 ${sel ? "opacity-25" : "opacity-0"}`} />
              <path d={a.d} fill="url(#face-sel)" className={`transition-opacity duration-300 ${sel ? "opacity-35" : hov ? "opacity-15" : "opacity-0"}`} />
              <path
                d={a.d}
                fill="transparent"
                stroke="#FFF8EE"
                strokeOpacity={sel ? 0.9 : hov ? 0.75 : 0.5}
                strokeWidth={0.75}
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke-opacity] duration-300"
              />
            </g>
          );
        })}
      </svg>

      {AREAS.map((a) => {
        const isSel = a.id === selected;
        const isHov = a.id === hover && !isSel;
        const left = (a.dot[0] / W) * 100;
        const top = (a.dot[1] / H) * 100;
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => onSelect(a.tab)}
            onPointerEnter={() => setHover(a.id)}
            onPointerLeave={() => setHover(null)}
            aria-pressed={isSel}
            aria-controls={`explore-${a.tab}`}
            style={{ left: `${left}%`, top: `${top}%` }}
            className={`absolute flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium leading-none text-white focus-visible:outline-2 focus-visible:outline-white md:text-[12px] ${
              a.side === "l" ? "-translate-x-full flex-row-reverse" : ""
            } -ml-[3px]`}
          >
            <span className="size-[6px] shrink-0 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,0.25)]" />
            <span className={`h-px w-2.5 bg-[#FFF8EE]/60 ${a.side === "l" ? "hidden sm:block" : ""}`} />
            <span
              className={`${a.side === "l" ? "px-1.5 sm:px-2.5" : "px-2.5"} py-[5px] ${a.side === "l" ? "max-w-[6.5em] whitespace-normal rounded-[12px] text-right leading-[1.15] sm:max-w-none sm:whitespace-nowrap sm:rounded-full" : "rounded-full"} transition-[background-color,box-shadow] duration-300 [text-shadow:0_1px_3px_rgba(60,35,20,0.45)] ${
                isSel
                  ? "bg-[linear-gradient(135deg,#a77a5c_0%,#5c3520_100%)] shadow-[0_2px_8px_rgba(60,35,20,0.25)] [text-shadow:none]"
                  : isHov
                    ? "bg-white/15"
                    : ""
              }`}
            >
              {t(a.label)}
            </span>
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
