"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { Chrome } from "@/components/Chrome";
import { InfiniteGrid } from "@/components/InfiniteGrid";
import { CoverGrid } from "@/components/CoverGrid";
import { Viewer } from "@/components/Viewer";
import { useApp } from "@/lib/store";

export default function Home() {
  const view = useApp((s) => s.view);
  const viewerOpen = useApp((s) => s.open);
  const lenisRef = useRef<Lenis | null>(null);

  // Drive body overflow: the infinite grid owns the viewport; projects scrolls.
  useEffect(() => {
    document.body.dataset.route = view;
    return () => {
      delete document.body.dataset.route;
    };
  }, [view]);

  // Smooth scroll — created once, driven by rAF.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.stop(); // off until the projects view is active
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Only smooth-scroll the projects view, and never while the viewer is open.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (view === "projects" && !viewerOpen) {
      lenis.scrollTo(0, { immediate: true });
      lenis.start();
    } else {
      lenis.stop();
    }
  }, [view, viewerOpen]);

  return (
    <>
      <Chrome />
      <main>{view === "grid" ? <InfiniteGrid /> : <CoverGrid />}</main>
      <Viewer />
    </>
  );
}
