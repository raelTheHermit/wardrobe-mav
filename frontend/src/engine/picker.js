// The deterministic outfit picker behind the Today screen. No AI and no randomness: the same
// wardrobe, profile, occasion, style and taps always give the same best pick and alternates.
//
//   1. Only available garments are used.
//   2. The existing engine generates and scores outfits for the chosen occasion and style lens.
//   3. "More like this / Less like this" taps add a small, capped nudge to the score.
//   4. The best pick is the top score; alternates must share at most one piece with it and each other.
//   5. Every pick gets up to three plain-English reasons built from the same numbers that ranked it.
import { generateOutfits } from "./index.js";
import { getFeatures, lc } from "./garmentFeatures.js";
import { describeMoves } from "./moves.js";

export const OCCASIONS = [
  { id: "everyday", label: "Everyday", context: "casual" },
  { id: "work", label: "Work", context: "work" },
  { id: "goingout", label: "Going out", context: "goingout" },
  { id: "event", label: "Church or event", context: "event" },
  { id: "lounge", label: "Lounge", context: "lounge" },
];

export const TAP_STEP = { piece: 0.04, color: 0.02, type: 0.02 };
export const TAP_CAP = 0.15;
export const emptyTaps = () => ({ piece: {}, color: {}, type: {} });

const occasionOf = (id) => OCCASIONS.find((o) => o.id === id) || OCCASIONS[0];
const clampNudge = (n) => Math.max(-TAP_CAP, Math.min(TAP_CAP, n));
const colorNameOf = (item) => getFeatures(item)?.colors?.[0]?.name || null;
const typeOf = (item) => lc(item.type || item.subtype || "") || null;

export function tapNudge(outfit, taps = emptyTaps()) {
  let total = 0;
  for (const item of outfit) {
    total += taps.piece?.[item.id] || 0;
    const color = colorNameOf(item);
    if (color) total += taps.color?.[color] || 0;
    const type = typeOf(item);
    if (type) total += taps.type?.[type] || 0;
  }
  return clampNudge(total);
}

// direction: +1 "more like this", -1 "less like this". Returns new taps; never mutates.
export function applyTap(taps, outfit, direction) {
  const next = { piece: { ...taps?.piece }, color: { ...taps?.color }, type: { ...taps?.type } };
  const bump = (group, key, step) => {
    if (!key) return;
    const value = (next[group][key] || 0) + direction * step;
    next[group][key] = Math.max(-TAP_CAP, Math.min(TAP_CAP, Number(value.toFixed(3))));
  };
  for (const item of outfit) {
    bump("piece", item.id, TAP_STEP.piece);
    bump("color", colorNameOf(item), TAP_STEP.color);
    bump("type", typeOf(item), TAP_STEP.type);
  }
  return next;
}

const sharedCount = (a, b) => {
  const ids = new Set(a.outfit.map((i) => i.id));
  return b.outfit.filter((i) => ids.has(i.id)).length;
};

// Warnings are kept: if a reason starts with "Watch out" it must survive the 3-reason cut.
const prioritise = (list) => [...list.filter((r) => r.startsWith("Watch out")), ...list.filter((r) => !r.startsWith("Watch out"))];

export function explain(entry, { occasion, styleLabel, nudge = 0 } = {}) {
  const items = entry.outfit || [];
  const b = entry.breakdown || {};
  const reasons = [];
  const how = describeMoves(entry.moves || [], items);

  const colors = items.flatMap((i) => getFeatures(i)?.colors || []);
  const chromatic = [...new Set(colors.filter((c) => !c.neutral).map((c) => c.name))];
  if (b.compatibility >= 0.65) {
    if (!chromatic.length) reasons.push("All neutral colours, so everything goes together without effort.");
    else if (chromatic.length === 1) reasons.push(`One colour (${chromatic[0]}) against neutrals keeps it easy to get right.`);
    else reasons.push(`${chromatic.slice(0, 2).join(" and ")} sit well together.`);
  }

  if (entry.fit?.items?.length) {
    const off = entry.fit.items.filter((f) => f.verdict !== "good" && f.verdict !== "unknown");
    const name = (id) => items.find((i) => i.id === id)?.name || "A piece";
    if (!off.length) reasons.push("Every piece is close to the fit you want.");
    else {
      const worst = [...off].sort((x, y) => x.score - y.score)[0];
      reasons.push(`${name(worst.id)} runs ${worst.verdict.replace("far ", "")} on you, so it is the weak spot of this outfit.`);
    }
  }

  if (b.context >= 0.7 && occasion) reasons.push(`Every piece sits at the right dressiness for ${occasion.label.toLowerCase()}.`);
  if (b.aesthetic >= 0.7 && styleLabel) reasons.push(`Fits the ${styleLabel} look: ${entry.look?.notes?.[0] || "colours and pieces suit it"}.`);
  else if (styleLabel && entry.look?.notes?.length) reasons.push(`Not a perfect ${styleLabel} match: ${entry.look.notes[0]}.`);
  const craftGood = (entry.craft?.checks || []).find((c) => c.good && c.text && c.id !== "shoe-formality");
  if (craftGood) reasons.push(craftGood.text.charAt(0).toUpperCase() + craftGood.text.slice(1) + ".");
  const craftBad = (entry.craft?.checks || []).find((c) => !c.good && c.text);
  if (craftBad) reasons.push(`Watch out: ${craftBad.text}.`);
  if (nudge > 0.01) reasons.push("Close to looks you tapped “More like this” on.");

  if (!reasons.length) reasons.push("The best combination available from what you own right now.");
  // How-to-wear instructions come first: they are what the user must actually do.
  return [...how, ...prioritise(reasons)].slice(0, 3);
}

export function pickOutfits({
  garments,
  occasion = "everyday",
  style = null,
  styleLabel = null,
  taps = emptyTaps(),
  profile = null,
  preferences = {},
  history = [],
}) {
  const occ = occasionOf(occasion);
  const prefs = style ? { ...preferences, aesthetic: style, styles: [style] } : preferences;
  const pool = generateOutfits({
    garments,
    context: occ.context,
    preferences: prefs,
    history,
    profile,
    limit: 12,
  });

  const rescored = pool
    .map((entry) => {
      const nudge = tapNudge(entry.outfit, taps);
      return { ...entry, nudge, finalScore: entry.score + nudge };
    })
    .sort((a, b) => b.finalScore - a.finalScore || a.id.localeCompare(b.id));

  const chosen = [];
  for (const entry of rescored) {
    if (chosen.every((c) => sharedCount(c, entry) <= 1)) chosen.push(entry);
    if (chosen.length === 3) break;
  }
  for (const entry of rescored) {
    if (chosen.length === 3) break;
    if (!chosen.includes(entry)) chosen.push(entry);
  }

  const withReasons = chosen.map((entry) => ({
    ...entry,
    reasons: explain(entry, { occasion: occ, styleLabel, nudge: entry.nudge }),
  }));
  return { occasion: occ, best: withReasons[0] || null, alternates: withReasons.slice(1, 3) };
}
