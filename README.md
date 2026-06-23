# Infinite Gallery — a portfolio starter

A minimal, visually-driven photography site with two views:

- **Grid** — an endless, draggable wall of your photos that drifts toward your cursor.
- **Galleries** — a clean, scrollable, gallery-by-gallery layout.

Click any photo to see it full-screen and step through the set. It's dark,
text-light, works on phones, and deploys free on Vercel. It comes with sample
images so it runs the moment you open it — you'll swap in your own.

---

## Get your own copy

This is a **GitHub template**. Click **“Use this template” → “Create a new
repository”** at the top of the repo page to get your own copy under your account
(or tell your AI assistant to do it). Then either:

- **Connect it to Vercel** (recommended): on [vercel.com](https://vercel.com),
  “Add New → Project → Import” your repo. Every time you push a change (e.g. new
  photos), Vercel rebuilds and redeploys automatically.
- **Or deploy from your computer** with the Vercel CLI — see “Put it online” below.

---

## The easy way: let Claude do it

This folder is set up so an AI assistant (Claude Code) can drive the whole thing.
Install [Claude Code](https://www.claude.com/product/claude-code), open this
folder, and paste something like:

> I have this infinite-gallery starter. Please read CLAUDE.md, get it running
> locally, then help me: (1) set my name and contact in lib/site.ts, (2) replace
> the sample photos in /content with my galleries, and (3) deploy it to Vercel.
> Walk me through anything you need from me (like my photos or a domain name).

Claude has a project guide (`CLAUDE.md`) it will follow. You can stop reading
here and just talk to it. The rest of this file is the same steps by hand.

---

## By hand

### 1. See it running
You'll need [Node.js](https://nodejs.org) (LTS). In a terminal, in this folder:

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:3000). You'll see the sample
gallery. Stop the server anytime with Ctrl-C.

### 2. Add your photos
Each **folder** inside `content/` is one gallery. The folder name becomes the
title; a number in front controls the order.

```
content/
  01-portraits/   →  "Portraits"
    img-001.jpg
    img-002.jpg
  02-landscapes/  →  "Landscapes"
    ...
```

Drop in `.jpg`, `.jpeg`, `.png`, or `.webp` (they sort by filename). Delete the
two sample folders. Then regenerate:

```bash
npm run gallery
```

That resizes everything for the web and updates the site. Re-run it whenever you
add or change photos. (You don't need to optimize images first — it handles
resizing. Big originals are fine.)

### 3. Make it yours
- **Your name + contact:** edit `lib/site.ts`.
- **Tile shape:** edit `TILE_ASPECT` in `lib/config.ts` — `1` = square,
  `4/5` = portrait, `3/2` = classic, `16/9` = wide. (The full-screen view always
  shows the whole, uncropped photo.)
- **Colors:** edit the values under `:root` in `app/globals.css` (it's a
  black gallery by default).
- **Favicon:** replace `app/icon.svg`.

### 4. Put it online (free, with Vercel)
1. Make a free account at [vercel.com](https://vercel.com).
2. Install the tool and sign in:
   ```bash
   npm i -g vercel
   vercel login
   ```
3. Deploy (run in this folder):
   ```bash
   vercel deploy --prod
   ```
   The first time, accept the defaults. When it finishes it prints your live URL
   (something like `your-project.vercel.app`).

**Using your own domain (e.g. `yourname.com`):**
1. Add the domain in your Vercel dashboard (Vercel can register it for you, or
   point your existing one — it'll show you how).
2. Attach it to **this project** from the terminal, in this folder:
   ```bash
   vercel domains add yourname.com
   vercel deploy --prod
   ```
3. If your domain ever shows a "Login / Authentication Required" page, that's
   Vercel's protection setting — make sure the domain is added to the project
   (step 2 above) rather than pointed at a one-off deployment, and it'll be
   public.

---

## Troubleshooting
- **"It won't start" / a missing-data error after deleting samples:** you removed
  the photos but didn't regenerate. Run `npm run gallery`.
- **New photos don't show:** run `npm run gallery` again (and refresh).
- **Deploys are always current:** `npm run build` (which Vercel runs) re-processes
  `content/` automatically, so what you deploy matches your folders.

## Good to know
- `lib/projects.ts` and everything in `public/gallery/` are **generated** — don't
  edit them by hand; change `content/` and re-run `npm run gallery`.
- `scripts/make-samples.mjs` only exists to create the placeholder photos. Once
  you've added your own, you can delete it.
