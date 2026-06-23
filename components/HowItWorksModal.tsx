"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

const ICONS = {
  cursor: (
    <path d="M5 3l6 14 2-5 5-2-13-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
  ),
  move: (
    <>
      <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  open: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M8 20h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </>
  ),
};

const STEPS_POINTER = [
  { icon: ICONS.cursor, title: "Drift", body: "Move your cursor — the wall drifts toward wherever you look." },
  { icon: ICONS.move, title: "Explore", body: "Drag or scroll to roam in any direction. The grid never ends." },
  { icon: ICONS.open, title: "Open", body: "Click any photo to view it full size and step through the gallery." },
  { icon: ICONS.grid, title: "Galleries", body: "Switch to Galleries (top right) for a structured, gallery-by-gallery view." },
];

const STEPS_TOUCH = [
  { icon: ICONS.move, title: "Explore", body: "Drag to roam the wall in any direction. It never ends." },
  { icon: ICONS.open, title: "Open", body: "Tap any photo to view it full size." },
  { icon: ICONS.cursor, title: "Swipe", body: "Swipe left or right through a gallery — swipe down to close." },
  { icon: ICONS.grid, title: "Galleries", body: "Tap Galleries (top right) for a structured, gallery-by-gallery view." },
];

export function HowItWorksModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const steps = touch ? STEPS_TOUCH : STEPS_POINTER;

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center p-4 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="How it works"
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-line bg-[#0b0b0b] p-7 sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
          An endless gallery
        </p>
        <h2 className="mt-3 font-serif text-[26px] font-light leading-[1.12] tracking-[-0.01em] text-ink sm:text-[32px]">
          Hi, I&rsquo;m {SITE.wordmarkName} &mdash;<br className="hidden sm:block" />{" "}
          {SITE.wordmarkRole}.
        </h2>
        <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">
          Selected photographs from a handful of galleries, on one endless wall.
        </p>

        <ul className="mt-6 space-y-5 sm:mt-7">
          {steps.map((s) => (
            <li key={s.title} className="flex items-start gap-4">
              <span className="mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-full border border-line text-ink">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  {s.icon}
                </svg>
              </span>
              <span>
                <span className="block text-[14px] font-semibold text-ink">{s.title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">
                  {s.body}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-8 w-full rounded-full bg-ink py-3 text-[13px] font-bold uppercase tracking-[0.1em] text-paper transition-opacity hover:opacity-90"
        >
          Start exploring
        </button>
      </div>
    </div>
  );
}
