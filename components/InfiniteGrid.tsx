"use client";

import { useEffect, useRef } from "react";
import { projects, pool } from "@/lib/projects";
import { useApp } from "@/lib/store";
import { TILE_ASPECT } from "@/lib/config";

const POOL_LEN = pool.length;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/* Deterministic scatter: a world cell always maps to the same slide,
   while neighbours rarely repeat. */
function cellToIndex(cx: number, cy: number) {
  let h = (Math.imul(cx, 374761393) + Math.imul(cy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h % POOL_LEN;
}

type Tile = {
  el: HTMLButtonElement;
  img: HTMLImageElement;
  i: number;
  j: number;
  key: number;
  poolIndex: number;
};

export function InfiniteGrid() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = rootRef.current!;
    if (!canvas || !root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Cursor-directed drift only makes sense with a real pointer. On touch the
    // grid is drag-to-pan with flick momentum (no idle drift toward a cursor).
    const allowDrift = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const FRICTION = 0.94;
    const MAX_DRIFT = reduce ? 0 : 2.4; // px/frame when cursor is at an edge
    const DRIFT_EASE = 0.05; // how quickly drift follows the cursor
    const SETTLE_SPEED = 3.5; // below this, cursor-drift takes over from inertia
    const CLICK_SLOP = 6;

    let tiles: Tile[] = [];
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let totalW = 0;
    let totalH = 0;
    let offsetX = 0;
    let offsetY = 0;
    let velX = 0;
    let velY = 0;
    let dragging = false;
    let pointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    let hovering = false;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let lastMove = 0; // timestamp of last cursor movement (for settle-on-still)
    let raf = 0;

    function tileDims() {
      const vw = window.innerWidth;
      const tileW = Math.round(Math.min(Math.max(vw * 0.25, 188), 360));
      const tileH = Math.round(tileW / TILE_ASPECT); // TILE_ASPECT = width / height
      const gap = vw < 720 ? 22 : 52; // generous breathing room
      return { tileW, tileH, gap };
    }

    function build() {
      const { tileW, tileH, gap } = tileDims();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      cellW = tileW + gap;
      cellH = tileH + gap;
      cols = Math.ceil(vw / cellW) + 2;
      rows = Math.ceil(vh / cellH) + 2;
      totalW = cols * cellW;
      totalH = rows * cellH;

      canvas.replaceChildren();
      tiles = [];

      const frag = document.createDocumentFragment();
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "ig-tile";
          el.style.width = `${tileW}px`;
          el.style.height = `${tileH}px`;

          const img = document.createElement("img");
          img.loading = "eager";
          img.decoding = "async";
          img.draggable = false;
          img.alt = "";
          img.addEventListener("load", () => img.classList.add("is-loaded"));

          el.appendChild(img);
          frag.appendChild(el);
          tiles.push({ el, img, i, j, key: -1, poolIndex: -1 });
        }
      }
      canvas.appendChild(frag);
      layout();
    }

    function layout() {
      for (let k = 0; k < tiles.length; k += 1) {
        const t = tiles[k];
        const rawX = t.i * cellW + offsetX;
        const rawY = t.j * cellH + offsetY;
        const x = mod(rawX, totalW) - cellW;
        const y = mod(rawY, totalH) - cellH;
        const worldCx = t.i - 1 - cols * Math.floor(rawX / totalW);
        const worldCy = t.j - 1 - rows * Math.floor(rawY / totalH);

        t.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        const idx = cellToIndex(worldCx, worldCy);
        if (idx !== t.key) {
          t.key = idx;
          t.poolIndex = idx;
          const item = pool[idx];
          t.img.classList.remove("is-loaded");
          t.img.src = item.slide.thumb;
          t.img.alt = item.title;
        }
      }
    }

    function markInteraction() {
      root.classList.add("ig-touched");
    }

    function tick() {
      if (!dragging) {
        const speed = Math.hypot(velX, velY);
        if (hovering && allowDrift && !reduce && speed < SETTLE_SPEED) {
          // Lazy drift toward the cursor: edges pan fast, centre is calm.
          // When the cursor holds still, settle so slides are easy to click.
          const still = performance.now() - lastMove > 140;
          const damp = still ? 0 : 1;
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight / 2;
          const nx = Math.max(-1, Math.min(1, (pointerX - cx) / cx));
          const ny = Math.max(-1, Math.min(1, (pointerY - cy) / cy));
          const targetVX = -Math.sign(nx) * nx * nx * MAX_DRIFT * damp;
          const targetVY = -Math.sign(ny) * ny * ny * MAX_DRIFT * damp;
          velX += (targetVX - velX) * DRIFT_EASE;
          velY += (targetVY - velY) * DRIFT_EASE;
        } else {
          // Let throw-inertia decay.
          velX *= FRICTION;
          velY *= FRICTION;
          if (Math.abs(velX) < 0.002) velX = 0;
          if (Math.abs(velY) < 0.002) velY = 0;
        }
        offsetX += velX;
        offsetY += velY;
      }
      layout();
      raf = requestAnimationFrame(tick);
    }

    /* ---- interactions ---- */
    function onPointerDown(e: PointerEvent) {
      if (e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      velX = velY = 0;
      canvas.classList.add("is-dragging");
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* no active pointer (e.g. synthetic events) — safe to ignore */
      }
      markInteraction();
    }

    function onPointerEnter(e: PointerEvent) {
      hovering = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastMove = performance.now();
    }

    function onPointerLeaveCanvas() {
      hovering = false;
    }

    function onPointerMove(e: PointerEvent) {
      // Track the cursor at all times so the field can drift toward it.
      pointerX = e.clientX;
      pointerY = e.clientY;
      hovering = true;
      lastMove = performance.now();
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      offsetX += dx;
      offsetY += dy;
      velX = velX * 0.5 + dx * 0.5;
      velY = velY * 0.5 + dy * 0.5;
      lastX = e.clientX;
      lastY = e.clientY;
      markInteraction();
    }

    function onPointerUp(e: PointerEvent) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      canvas.classList.remove("is-dragging");
      if (reduce) {
        velX = 0;
        velY = 0;
      }
      const moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
      if (moved <= CLICK_SLOP) {
        // Pointer capture redirects e.target to the canvas, so hit-test by
        // coordinates to find the tile actually under the release point.
        const hit = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const tileEl = hit?.closest(".ig-tile");
        const entry = tiles.find((t) => t.el === tileEl);
        if (entry && entry.poolIndex >= 0) openFromPool(entry.poolIndex);
      }
      markInteraction();
    }

    function onWheel(e: WheelEvent) {
      e.preventDefault();
      offsetX -= e.deltaX;
      offsetY -= e.deltaY;
      velX = -e.deltaX * 0.25;
      velY = -e.deltaY * 0.25;
      markInteraction();
    }

    function openFromPool(poolIndex: number) {
      const item = pool[poolIndex];
      const project = projects[item.projectIndex];
      useApp.getState().openViewer(project, item.allIndex);
    }

    let resizeTimer = 0;
    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 160);
    }

    build();
    raf = requestAnimationFrame(tick);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerenter", onPointerEnter);
    canvas.addEventListener("pointerleave", onPointerLeaveCanvas);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerenter", onPointerEnter);
      canvas.removeEventListener("pointerleave", onPointerLeaveCanvas);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      canvas.replaceChildren();
    };
  }, []);

  return (
    <div ref={rootRef} className="ig-root fixed inset-0 z-0 overflow-hidden">
      <div ref={canvasRef} className="ig-canvas absolute inset-0" />
      <div className="ig-vignette pointer-events-none absolute inset-0 z-10" aria-hidden />
    </div>
  );
}
