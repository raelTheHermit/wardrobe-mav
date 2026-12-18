// Reads a garment's colours from its photo with plain pixel maths (no AI, no network).
//   1. Look at a small copy of the photo, centre first: the garment is usually in the middle and
//      the bed, floor or wall around it is not.
//   2. Group the pixels into a few colour clusters (k-means in CIELAB, deterministic start).
//   3. Drop a cluster that lives mostly on the photo's edge (the background).
//   4. Return the biggest remaining clusters as hex colours, each snapped to the named palette.
import { hexToLab, snapToPalette } from "./colorSnap.js";

const K = 4;
const hex2 = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
const toHex = (r, g, b) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// rgba: flat RGBA array of a width x height image. Returns [{ hex, name, share }] largest first.
export function dominantColors(rgba, width, height, { k = K, max = 3 } = {}) {
  const px = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (rgba[i + 3] < 128) continue; // transparent
      const lab = hexToLab(toHex(rgba[i], rgba[i + 1], rgba[i + 2]));
      const nx = (x + 0.5) / width - 0.5;
      const ny = (y + 0.5) / height - 0.5;
      const edge = Math.max(Math.abs(nx), Math.abs(ny)) > 0.38; // outer ring of the photo
      px.push({ lab, rgb: [rgba[i], rgba[i + 1], rgba[i + 2]], edge, w: edge ? 0.35 : 1 });
    }
  }
  if (!px.length) return [];

  // Deterministic seeds: start from the pixel nearest the mean, then repeatedly the one farthest from all seeds.
  const mean = [0, 1, 2].map((c) => px.reduce((s, p) => s + p.lab[c], 0) / px.length);
  const seeds = [px.reduce((a, b) => (dist(b.lab, mean) < dist(a.lab, mean) ? b : a)).lab];
  while (seeds.length < Math.min(k, px.length)) {
    let far = px[0];
    let farD = -1;
    for (const p of px) {
      const d = Math.min(...seeds.map((s) => dist(p.lab, s)));
      if (d > farD) { farD = d; far = p; }
    }
    if (farD < 4) break; // everything left is already nearly the same colour
    seeds.push(far.lab);
  }

  let centres = seeds;
  let assign = new Array(px.length).fill(0);
  for (let iter = 0; iter < 12; iter += 1) {
    assign = px.map((p) => {
      let best = 0;
      for (let c = 1; c < centres.length; c += 1) if (dist(p.lab, centres[c]) < dist(p.lab, centres[best])) best = c;
      return best;
    });
    centres = centres.map((old, c) => {
      let w = 0;
      const sum = [0, 0, 0];
      px.forEach((p, i) => { if (assign[i] === c) { w += p.w; for (let a = 0; a < 3; a += 1) sum[a] += p.lab[a] * p.w; } });
      return w ? sum.map((v) => v / w) : old;
    });
  }

  const total = px.reduce((s, p) => s + p.w, 0);
  const edgeCount = px.filter((p) => p.edge).length;
  const centreCount = px.length - edgeCount;
  const clusters = centres.map((_, c) => {
    const members = px.filter((_p, i) => assign[i] === c);
    const weight = members.reduce((s, p) => s + p.w, 0);
    const ring = members.filter((p) => p.edge).length / (edgeCount || 1); // how much of the photo's edge this colour covers
    const middle = members.filter((p) => !p.edge).length / (centreCount || 1); // how much of the middle
    const rgb = [0, 1, 2].map((a) => members.reduce((s, p) => s + p.rgb[a] * p.w, 0) / (weight || 1));
    return { members: members.length, share: weight / total, ring, middle, rgb };
  }).filter((c) => c.members > 0);

  // Background = a colour that covers most of the edge but little of the middle.
  let kept = clusters.filter((c) => !(c.ring > 0.5 && c.middle < c.ring * 0.7));
  if (!kept.length) kept = clusters;
  const keptTotal = kept.reduce((s, c) => s + c.share, 0);

  return kept
    .sort((a, b) => b.share - a.share)
    .slice(0, max)
    .map((c) => {
      const hex = toHex(...c.rgb);
      return { hex, name: snapToPalette(hex)?.name || "unknown", share: Number((c.share / keptTotal).toFixed(2)) };
    });
}

// Browser only: shrink the photo to 48px and read its pixels.
export async function readPhotoColors(file, size = 48) {
  const bitmap = await createImageBitmap(file);
  const scale = size / Math.max(bitmap.width, bitmap.height);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, w, h);
  return dominantColors(ctx.getImageData(0, 0, w, h).data, w, h);
}
