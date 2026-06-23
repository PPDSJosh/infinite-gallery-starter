// ── Gallery look & feel ───────────────────────────────────────────────
// Shape of every tile in the infinite grid and the project grid, as
// width / height. The fullscreen viewer always shows the FULL, uncropped
// image regardless of this — tiles are just the browsing crop.
//
//   1        → square        (great for mixed portrait + landscape)
//   4 / 5    → portrait       (0.8)
//   3 / 2    → classic photo  (1.5)
//   16 / 9   → wide / landscape (1.777…)
//
// Set it to whatever ratio you like.
export const TILE_ASPECT = 1;

// CSS-friendly string for the same ratio (used in `aspect-ratio`).
export const TILE_ASPECT_CSS = String(TILE_ASPECT);
