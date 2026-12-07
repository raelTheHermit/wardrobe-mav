// Scores how well an outfit fits a named look (data/looks.js) using only what garments already carry:
// dressiness, colour, material, pattern, type words and fit volume. No per-garment style tags.
import { getLook } from "../data/looks.js";
import { clamp01, getFeatures, lc, mean, round } from "./garmentFeatures.js";

const LOUD = new Set(["red", "orange", "yellow", "pink", "purple"]);
const WEIGHTS = { formality: 0.25, colour: 0.25, pieces: 0.2, material: 0.1, pattern: 0.1, volume: 0.1 };
const has = (text, words = []) => words.some((w) => text.includes(w));
const nameOf = (item) => lc(`${item.name ?? ""} ${item.type ?? ""} ${item.subtype ?? ""}`);

function formalityPart(feats, [lo, hi]) {
  const avg = mean(feats.map((f) => f.formality));
  if (avg === null) return null;
  const gap = avg < lo ? lo - avg : avg > hi ? avg - hi : 0;
  return { score: clamp01(1 - gap / 0.35), note: gap ? (avg < lo ? "a bit too casual for this look" : "a bit too dressy for this look") : "dressiness fits" };
}

function colourPart(feats, look) {
  const scored = feats.filter((f) => f.family !== "accessory" && f.colors?.length);
  if (!scored.length || !look.core) return null;
  const core = new Set(look.core);
  const accent = new Set(look.accent || []);
  let total = 0;
  let loud = 0;
  for (const f of scored) {
    const names = f.colors.map((c) => c.name);
    const inCore = names.some((n) => core.has(n));
    const inAccent = names.some((n) => accent.has(n));
    total += inCore ? 1 : inAccent ? 0.8 : 0.25;
    if (names.some((n) => LOUD.has(n)) && !inCore && !inAccent) loud += 1;
  }
  let score = total / scored.length;
  if (!look.bright && loud) score -= 0.15 * loud;
  const ok = score >= 0.75;
  return { score: clamp01(score), note: ok ? "colours belong to this look" : "colours stray from this look's palette" };
}

function textPart(items, feats, rule, field) {
  if (!rule) return null;
  const hits = items.map((item, i) => {
    const text = field === "material" ? `${feats[i].material} ${nameOf(item)}` : nameOf(item);
    if (has(text, rule.avoid)) return 0;
    if (rule.like && has(text, rule.like)) return 1;
    return null; // no evidence either way
  }).filter((v) => v !== null);
  if (!hits.length) return null;
  return { score: mean(hits), hitsAvoid: hits.includes(0) };
}

function patternPart(feats, rule) {
  if (!rule) return null;
  const vals = feats.filter((f) => f.family !== "accessory").map((f) => {
    if ((rule.avoid || []).includes(f.pattern)) return 0;
    if ((rule.ok || []).includes(f.pattern)) return 1;
    return 0.5;
  });
  return vals.length ? { score: mean(vals) } : null;
}

function volumePart(feats, [lo, hi]) {
  const vals = feats.filter((f) => f.family === "top" || f.family === "bottom").map((f) => {
    const gap = f.volume < lo ? lo - f.volume : f.volume > hi ? f.volume - hi : 0;
    return clamp01(1 - gap / 0.3);
  });
  return vals.length ? { score: mean(vals) } : null;
}

// Returns { score, coverage, parts, notes }. coverage = share of rule weight that had evidence.
export function lookMatchDetail(outfit, lookId) {
  const look = getLook(lookId);
  if (!look || !Array.isArray(outfit) || !outfit.length) return null;
  const feats = outfit.map(getFeatures);
  const shoes = outfit.filter((_, i) => feats[i].family === "footwear");
  const shoeFeats = shoes.map(getFeatures);

  const parts = {
    formality: look.formality ? formalityPart(feats, look.formality) : null,
    colour: colourPart(feats, look),
    pieces: (() => {
      const base = textPart(outfit, feats, look.pieces, "name");
      const shoe = look.shoes ? textPart(shoes, shoeFeats, look.shoes, "name") : null;
      if (!base && !shoe) return null;
      const all = [base?.score, shoe?.score].filter((v) => v !== undefined);
      return { score: mean(all), hitsAvoid: Boolean(base?.hitsAvoid || shoe?.hitsAvoid) };
    })(),
    material: textPart(outfit, feats, look.materials, "material"),
    pattern: patternPart(feats, look.patterns),
    volume: look.volume ? volumePart(feats, look.volume) : null,
  };

  let total = 0;
  let weight = 0;
  for (const [key, part] of Object.entries(parts)) {
    if (!part) continue;
    total += part.score * WEIGHTS[key];
    weight += WEIGHTS[key];
  }
  const notes = [];
  if (parts.formality?.note) notes.push(parts.formality.note);
  if (parts.colour?.note) notes.push(parts.colour.note);
  if (parts.pieces?.hitsAvoid) notes.push("includes a piece this look avoids");
  const full = Object.values(WEIGHTS).reduce((s, w) => s + w, 0);
  return { look, score: weight ? round(clamp01(total / weight)) : 0.5, coverage: round(weight / full, 2), parts, notes };
}
