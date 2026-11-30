"use client";

import { useState } from "react";
import type { OutcomeKey } from "@/content/pdp";

/**
 * Facial care areas drawn over explore-model.png in the image's own 540×367 coordinate space
 * (viewBox = image size, image is object-cover in an aspect-[540/367] box), so paths and labels
 * scale with the image and never drift off the face. Paths follow this model's contours; the
 * cheek and jaw use the side not covered by her hand.
 *
 * Each area opens one of the existing result tabs; no new numbers are introduced.
 */
type Area = { id: string; label: string; tab: OutcomeKey; d: string; dot: [number, number]; side: "l" | "r" };

const AREAS: Area[] = [
  {
    id: "forehead",
    label: "Forehead",
    tab: "texture",
    d: "M118 27C138 10 182 2 228 2C272 2 310 10 334 25C306 31 266 24 226 25C186 26 148 34 118 27Z",
    dot: [226, 16],
    side: "r",
  },
  {
    id: "eye",
    label: "Eye Area",
    tab: "eye",
    d: "M228 99C242 91 270 87 299 91C315 95 322 105 318 116C301 126 263 128 241 122C228 117 222 107 228 99Z",
    dot: [272, 112],
    side: "r",
  },
  {
    id: "cheeks",
    label: "Cheeks",
    tab: "hydration",
    d: "M251 129C273 115 302 117 313 134C321 156 317 184 300 196C280 207 257 198 248 178C241 160 240 141 251 129Z",
    dot: [282, 160],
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
    id: "chin",
    label: "Chin",
    tab: "chin",
    d: "M182 263C205 253 245 253 268 263C276 279 270 294 250 302C228 308 200 306 186 296C174 286 172 273 182 263Z",
    dot: [226, 284],
    side: "r",
  },
  {
    id: "jawline",
    label: "Jawline",
    tab: "elasticity",
    d: "M106 170C108 200 118 232 136 258C150 278 166 292 182 301L187 293C171 284 157 270 145 252C129 228 119 200 116 172Z",
    dot: [131, 238],
    side: "l",
  },
];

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
          const on = a.id === selected || a.id === hover;
          return (
            <g key={a.id} className="cursor-pointer" onPointerEnter={() => setHover(a.id)} onPointerLeave={() => setHover(null)} onClick={() => onSelect(a.tab)}>
              {/* glow + fill fade in/out together (300ms) */}
              <path d={a.d} fill="url(#face-sel)" filter="url(#face-glow)" className={`transition-opacity duration-300 ${on ? "opacity-30" : "opacity-0"}`} />
              <path d={a.d} fill="url(#face-sel)" className={`transition-opacity duration-300 ${on ? "opacity-35" : "opacity-0"}`} />
              <path
                d={a.d}
                fill="transparent"
                stroke={on ? "#FFF6EC" : "#ffffff"}
                strokeOpacity={on ? 0.95 : 0.5}
                strokeWidth={on ? 1 : 0.7}
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke-opacity] duration-300"
              />
            </g>
          );
        })}
      </svg>

      {AREAS.map((a) => {
        const isSel = a.id === selected;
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
            <span className={`h-px w-2.5 bg-white/60 ${isSel ? "" : "hidden"}`} />
            <span
              className={`rounded-full px-2.5 py-[5px] transition-[background-color,box-shadow] duration-300 [text-shadow:0_1px_3px_rgba(60,35,20,0.45)] ${
                isSel ? "bg-[linear-gradient(135deg,#a77a5c_0%,#5c3520_100%)] shadow-[0_2px_8px_rgba(60,35,20,0.25)] [text-shadow:none]" : ""
              }`}
            >
              {t(a.label)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
