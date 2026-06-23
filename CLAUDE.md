# Project guide for Claude

This is an **infinite-grid photography portfolio** — a Next.js (App Router) site
with two views: a draggable, endless image wall, and a structured
gallery-by-gallery scroll. Built to be almost text-free and visually driven.

When the user asks you to set this up, add photos, restyle it, or deploy it,
use this file as your map. Prefer the simple, documented paths below over
re-architecting anything.

## Stack
- Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS v4
- GSAP (small transitions), Lenis (smooth scroll on the Galleries view), Zustand (UI state)
- `sharp` for the photo pipeline
- Deploys to Vercel

> Note: Next.js 16 has breaking changes vs older versions. If you touch routing,
> config, metadata, or image APIs, check `node_modules/next/dist/docs/` first.

## How content works (important)
Photos are **not** committed as code. The flow is:

1. The user drops folders of photos into `content/`. Each subfolder is one
   gallery; its name becomes the title. A numeric prefix orders galleries:
   `content/01-street/`, `content/02-coast/`.
2. `npm run gallery` (script: `scripts/build-gallery.mjs`) resizes every photo
   into `public/gallery/<slug>/{thumb,full}/` and regenerates `lib/projects.ts`
   (the typed data the UI reads: `projects[]` and a flattened `pool[]`).
3. `npm run build` runs the pipeline automatically before `next build`, so a
   deploy is always fresh.

`lib/projects.ts` is generated — never hand-edit it. Change photos in `content/`
and re-run `npm run gallery`.

## The files you'll actually edit
- `lib/site.ts` — name, role, email, optional link (Instagram/site), live URL.
  This is the only identity text on the site.
- `lib/config.ts` — `TILE_ASPECT` (tile shape; `1` = square, `4/5` portrait,
  `3/2`, `16/9`, etc.). Applies to both grids; the fullscreen viewer always
  shows the full uncropped image.
- `app/globals.css` — the theme tokens under `:root` (`--paper` background,
  `--ink` text, `--marigold` accent, etc.). Default is a true-black gallery.
- `app/icon.svg` — the favicon (a neutral lens mark). Replace with their own.
- `components/HowItWorksModal.tsx` — the first-visit guide copy (greeting is
  driven by `lib/site.ts`).

## Architecture
- `app/page.tsx` — composes everything; toggles Grid vs Galleries; drives Lenis.
- `components/Chrome.tsx` — fixed top bar: wordmark, Contact, the Grid/Galleries
  toggle, and the "?" that reopens the guide.
- `components/InfiniteGrid.tsx` — the endless wall. A recycled pool of tiles with
  modulo wrapping; pointer drag + wheel + inertia; cursor-directed drift on
  desktop (disabled on touch). Tile size derives from `TILE_ASPECT`.
- `components/CoverGrid.tsx` — the Galleries view: per gallery, two hero images
  then the rest 4-across; click any to open the viewer.
- `components/Viewer.tsx` — fullscreen image; arrows / arrow keys / swipe to move
  through a gallery; "See all" contact sheet; Esc / click-out / swipe-down close.
- `components/ContactModal.tsx`, `HowItWorksModal.tsx` — the two dialogs.
- `lib/store.ts` — Zustand store (current view + viewer state).

## Common tasks
**Add / change photos:** edit folders in `content/`, then `npm run gallery`
(or just `npm run dev` after, then re-run gallery when photos change).

**Change tile shape:** set `TILE_ASPECT` in `lib/config.ts`.

**Change colors:** edit the `:root` tokens in `app/globals.css`. For a light
theme, raise `--paper` toward white and drop `--ink` toward black (and the
infinite-grid vignette in the same file fades to `--paper`, so it follows).

**Change identity / greeting:** edit `lib/site.ts`.

**Run locally:** `npm install` → `npm run gallery` → `npm run dev` → open the
printed localhost URL.

## Deploy to Vercel (and the gotchas)
This repo is a GitHub **template**. The smoothest path is to import the user's
repo into Vercel (vercel.com → Add New → Project → Import) so it auto-deploys on
every push. The CLI path below also works and is good for the first deploy.

1. `npm i -g vercel` (or use `npx vercel`). `vercel login`.
2. From the project folder: `vercel deploy --prod --yes`. First run creates the
   project; the build runs `npm run gallery` then `next build`.
3. Custom domain: add it to **this project** (not just the account) —
   `vercel domains add <domain>` **run from inside the project folder** — then
   redeploy with `vercel deploy --prod` so production auto-assigns it.
4. If the domain shows a Vercel login wall (HTTP 401), that's Deployment
   Protection. Don't alias the domain to a raw deployment URL — adding it as a
   project production domain (step 3) is what makes it public.
5. All images live in `public/` (served statically + optimized by `next/image`).
   Never symlink assets from outside the project — Vercel won't follow it.

## Conventions
- Keep it text-light and dark/visual by default; the imagery is the content.
- TypeScript everywhere; run `npx tsc --noEmit` to check before deploying.
