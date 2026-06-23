"use client";

import { useEffect } from "react";
import { SITE } from "@/lib/site";

export function ContactModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const linkHandle = SITE.link.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[440px] rounded-2xl border border-line bg-[#0b0b0b] p-8 sm:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:bg-white/8 hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
          Contact
        </p>

        <div className="mt-6 space-y-6">
          <a href={`mailto:${SITE.contactEmail}`} className="group block">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Email
            </span>
            <span className="mt-1 block font-serif text-[26px] font-light leading-tight text-ink transition-colors group-hover:text-marigold sm:text-[30px]">
              {SITE.contactEmail}
            </span>
          </a>

          {SITE.link.url ? (
            <a
              href={SITE.link.url}
              target="_blank"
              rel="noreferrer"
              className="group block border-t border-line pt-6"
            >
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                {SITE.link.label}
              </span>
              <span className="mt-1 flex items-center gap-2 font-serif text-[26px] font-light leading-tight text-ink transition-colors group-hover:text-marigold sm:text-[30px]">
                {linkHandle}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="opacity-60">
                  <path d="M7 17L17 7M17 7H9M17 7v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
