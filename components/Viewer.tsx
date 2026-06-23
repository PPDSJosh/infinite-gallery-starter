"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useApp } from "@/lib/store";

const TAP_SLOP = 8;
const SWIPE = 48;

export function Viewer() {
  const open = useApp((s) => s.open);
  const project = useApp((s) => s.project);
  const index = useApp((s) => s.index);
  const seeAll = useApp((s) => s.seeAll);
  const next = useApp((s) => s.next);
  const prev = useApp((s) => s.prev);
  const goTo = useApp((s) => s.goTo);
  const toggleSeeAll = useApp((s) => s.toggleSeeAll);
  const setSeeAll = useApp((s) => s.setSeeAll);
  const close = useApp((s) => s.close);

  const everOpened = useRef(false);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);
  const consumed = useRef(false);

  if (open) everOpened.current = true;

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") seeAll ? setSeeAll(false) : close();
      else if (!seeAll && e.key === "ArrowRight") next();
      else if (!seeAll && e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, seeAll, next, prev, close, setSeeAll]);

  // Crossfade the large image on change
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!open || seeAll || reduce || !imgWrapRef.current) return;
    gsap.fromTo(
      imgWrapRef.current,
      { opacity: 0.3 },
      { opacity: 1, duration: 0.4, ease: "power2.out" },
    );
  }, [index, open, seeAll]);

  if (!everOpened.current || !project) return null;

  const slide = project.slides[index];
  const atFirst = index === 0;
  const atLast = index === project.slides.length - 1;

  /* swipe vs tap on the large view */
  const onPointerDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
    consumed.current = false;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = down.current;
    down.current = null;
    if (!start || seeAll) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) <= TAP_SLOP) return;
    consumed.current = true;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE) {
      dx < 0 ? next() : prev();
    } else if (dy > SWIPE) {
      close();
    }
  };

  const onBackdropClick = () => {
    if (consumed.current) {
      consumed.current = false;
      return;
    }
    seeAll ? setSeeAll(false) : close();
  };

  return (
    <div
      className="fixed inset-0 z-50 transition-opacity duration-300 ease-[var(--ease-out-soft)]"
      style={{ opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none" }}
      aria-hidden={!open}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div className="absolute inset-0 bg-black" onClick={onBackdropClick} />

      {/* -------- Large view -------- */}
      {!seeAll && (
        <>
          <div
            ref={imgWrapRef}
            className="pointer-events-none absolute inset-0 grid place-items-center p-3 sm:p-12"
          >
            <div className="relative h-full w-full">
              <Image
                key={slide.full}
                src={slide.full}
                alt={project.title}
                fill
                sizes="100vw"
                className="object-contain"
                priority
                draggable={false}
              />
            </div>
          </div>

          {/* Prev / Next */}
          {!atFirst && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="group absolute left-0 top-0 z-10 flex h-full w-1/5 items-center justify-start pl-3 sm:pl-6"
              aria-label="Previous slide"
            >
              <Chevron dir="left" />
            </button>
          )}
          {!atLast && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="group absolute right-0 top-0 z-10 flex h-full w-1/5 items-center justify-end pr-3 sm:pr-6"
              aria-label="Next slide"
            >
              <Chevron dir="right" />
            </button>
          )}

          {/* Bottom controls: position + See all */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-4 pb-6">
            <span className="rounded-full border border-line bg-black/50 px-4 py-2 text-[12px] font-semibold tabular-nums tracking-[0.08em] text-ink-soft backdrop-blur-md">
              {index + 1} / {project.slides.length}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSeeAll();
              }}
              className="rounded-full border border-line bg-white/8 px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur-md transition-colors hover:bg-white/16"
            >
              See all
            </button>
          </div>

          {/* Close */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-line bg-white/8 text-ink backdrop-blur-md transition-colors hover:bg-white/16 sm:right-6 sm:top-6"
            aria-label="Close"
          >
            <Cross />
          </button>
        </>
      )}

      {/* -------- See all (contact sheet) -------- */}
      {seeAll && (
        <div
          data-lenis-prevent
          className="absolute inset-0 z-10 overflow-y-auto px-3 pb-16 pt-20 sm:px-6 sm:pt-24"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setSeeAll(false)}
            className="fixed right-3 top-3 z-30 grid h-10 w-10 place-items-center rounded-full border border-line bg-white/8 text-ink backdrop-blur-md transition-colors hover:bg-white/16 sm:right-6 sm:top-6"
            aria-label="Back"
          >
            <Cross />
          </button>
          <div className="mx-auto grid max-w-[1700px] grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {project.slides.map((s, i) => (
              <button
                key={s.number}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Slide ${s.number}`}
                className={`relative overflow-hidden rounded-[4px] bg-paper-2 ring-1 ring-inset transition-all ${
                  i === index ? "ring-ink/70" : "ring-white/10 hover:ring-white/30"
                }`}
              >
                <span className="relative block aspect-[16/9]">
                  <Image
                    src={s.thumb}
                    alt={project.title}
                    fill
                    sizes="(min-width:1280px) 20vw, (min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 hover:scale-[1.04]"
                    loading="lazy"
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/8 text-ink backdrop-blur-md transition-colors group-hover:bg-white/16">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function Cross() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
