"use client";

import { useEffect, useRef, type ReactNode, type SVGProps } from "react";

/** Small line icons used by Account / Passport / Order screens (24px, 1.5 stroke, currentColor). */
type P = SVGProps<SVGSVGElement>;
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
  user: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  ),
  device: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M10 18h4" />
    </svg>
  ),
  box: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </svg>
  ),
  gift: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v9h14v-9M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z" />
    </svg>
  ),
  signOut: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />
    </svg>
  ),
  mail: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  lock: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  shield: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  globe: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
    </svg>
  ),
  pin: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  chevron: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="m9 6 6 6-6 6" />
    </svg>
  ),
  arrow: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  check: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
  wrench: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z" />
      <path d="M14.5 6.5 17 4l3 3-2.5 2.5" />
    </svg>
  ),
  doc: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M9 11h6M9 15h6M14 3v5h5" />
    </svg>
  ),
  headset: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </svg>
  ),
  truck: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  ),
  copy: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </svg>
  ),
  crown: (p: P) => (
    <svg {...base} {...p} aria-hidden>
      <path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z" />
    </svg>
  ),
};

/** Accessible modal dialog: focus moves in on open, Escape / backdrop closes, focus returns on close. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,select,button,[href]")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-espresso/45 p-4 backdrop-blur-[2px] animate-[ruba-fade_.25s_ease]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-[480px] rounded-[24px] bg-cream p-7 shadow-[0_20px_60px_rgb(60_48_44/0.3)] md:p-8">
        <h2 className="text-[24px] font-semibold text-heading">{title}</h2>
        {children}
      </div>
    </div>
  );
}

/** Status pill — Figma "Delivered" (sage) / "Shipped" (sand) / warranty active. */
export function StatusPill({ tone, children }: { tone: "ok" | "warn" | "info"; children: ReactNode }) {
  const cls =
    tone === "ok" ? "bg-[#dfe3d6] text-[#3f5a3a]" : tone === "warn" ? "bg-[#f3dcc0] text-[#7a5326]" : "bg-[#eadfd7] text-button-dark";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-[3px] text-[13px] font-medium ${cls}`}>
      {tone === "ok" && <Icon.check className="size-[14px]" />}
      {tone === "warn" && <Icon.truck className="size-[14px]" />}
      {children}
    </span>
  );
}

export function DemoBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-muted px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
      <span className="size-1.5 rounded-full bg-[#c49a6c]" aria-hidden />
      {label}
    </span>
  );
}

export const gradientBtn = "bg-[linear-gradient(180deg,#c5a58f_0%,#8c6047_100%)] text-white hover:brightness-110";
export const inputCls = (err?: boolean) =>
  `mt-1.5 h-12 w-full rounded-[10px] border bg-white px-4 text-[15px] text-ink-soft outline-none transition-colors focus:border-heading ${
    err ? "border-[#b4533c] bg-[#fdf3f0]" : "border-[#d6c4b8]"
  }`;
