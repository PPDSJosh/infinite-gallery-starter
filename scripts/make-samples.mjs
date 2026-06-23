// One-off: generates placeholder sample photos so the starter runs out of the
// box. Safe to delete — and you should, once you've added your own photos.
import { mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = join(ROOT, "content");

const DIMS = [
  [1600, 1200],
  [1200, 1600],
  [1500, 1500],
  [1800, 1200],
];

const SETS = [
  { folder: "01-light", count: 10, hue: 28 },
  { folder: "02-form", count: 8, hue: 212 },
];

function svg(w, h, hue, n) {
  const a = `hsl(${hue} 45% 24%)`;
  const b = `hsl(${(hue + 40) % 360} 55% 50%)`;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
      </linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <text x="50%" y="50%" fill="rgba(255,255,255,0.92)" font-family="Georgia, serif"
        font-size="${Math.round(Math.min(w, h) * 0.34)}" text-anchor="middle"
        dominant-baseline="central">${String(n).padStart(2, "0")}</text>
    </svg>`,
  );
}

for (const set of SETS) {
  const dir = join(CONTENT, set.folder);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (let i = 1; i <= set.count; i++) {
    const [w, h] = DIMS[(i - 1) % DIMS.length];
    await sharp(svg(w, h, set.hue, i)).jpeg({ quality: 86 }).toFile(join(dir, `sample-${String(i).padStart(2, "0")}.jpg`));
  }
  console.log(`made ${set.count} samples in content/${set.folder}`);
}
