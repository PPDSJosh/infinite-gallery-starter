"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { SITE } from "@/lib/site";
import { ContactModal } from "./ContactModal";
import { HowItWorksModal } from "./HowItWorksModal";

const INTRO_KEY = "ppds-intro-seen";

export function Chrome() {
  const view = useApp((s) => s.view);
  const setView = useApp((s) => s.setView);
  const close = useApp((s) => s.close);
  const [contactOpen, setContactOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Auto-show the guide on a first-time visit.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(INTRO_KEY)) setHelpOpen(true);
  }, []);

  // Mark as seen only when dismissed, so it survives dev double-mounts.
  const dismissHelp = () => {
    setHelpOpen(false);
    if (typeof window !== "undefined") localStorage.setItem(INTRO_KEY, "1");
  };

  const goHome = () => {
    close();
    setView("grid");
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <button
          type="button"
          onClick={goHome}
          className="group flex items-center gap-3"
          aria-label={`${SITE.wordmarkName} — home`}
        >
          <span className="block h-[18px] w-[18px] rounded-[5px] bg-ink shadow-[inset_0_0_0_4px_var(--paper)] transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45" />
          <span className="flex items-baseline gap-2 text-[14px] leading-none">
            <span className="font-semibold tracking-[-0.01em] text-ink">
              {SITE.wordmarkName}
            </span>
            <span className="hidden text-muted sm:inline" aria-hidden>
              |
            </span>
            <span className="hidden font-medium text-ink-soft sm:inline">
              {SITE.wordmarkRole}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          {view === "grid" && (
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="How it works"
              className="grid h-8 w-8 place-items-center rounded-full border border-line text-[13px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              ?
            </button>
          )}
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Contact
          </button>

          <div
            className="relative inline-flex rounded-full border border-line bg-white/5 p-1"
            role="tablist"
            aria-label="View mode"
          >
            <span
              aria-hidden
              className="absolute left-1 top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-[420ms] ease-[var(--ease-out-soft)]"
              style={{ transform: view === "projects" ? "translateX(100%)" : "none" }}
            />
            {(["grid", "projects"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`relative z-10 h-8 w-[84px] shrink-0 rounded-full text-center text-[12px] font-bold uppercase tracking-[0.04em] transition-colors duration-300 ${
                  view === v ? "text-paper" : "text-muted"
                }`}
              >
                {v === "grid" ? "Grid" : "Galleries"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <HowItWorksModal open={helpOpen} onClose={dismissHelp} />
    </>
  );
}
