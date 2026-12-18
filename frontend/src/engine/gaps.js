// "Worth adding": which single plain piece would improve your outfits the most.
// For each candidate we add it to the wardrobe in memory, re-run the picker for every occasion, and
// add up how much the best outfit improved. Deterministic: same closet, same answer. No AI.
import { generateOutfits } from "./index.js";
import { OCCASIONS } from "./picker.js";
import { getFeatures } from "./garmentFeatures.js";

const piece = (id, name, category, type, color, extra = {}) => ({ id: `gap-${id}`, name, category, type, color, fit: "regular", status: "available", ...extra });

const CANDIDATES = [
  { what: "a pair of black sneakers", item: piece("black-sneakers", "Black sneakers", "footwear", "sneakers", "black") },
  { what: "a pair of white sneakers", item: piece("white-sneakers", "White sneakers", "footwear", "sneakers", "white") },
  { what: "a pair of brown leather shoes", item: piece("brown-shoes", "Brown leather loafers", "footwear", "loafers", "brown", { material: "leather" }) },
  { what: "plain black trousers", item: piece("black-trousers", "Black trousers", "bottom", "trouser", "black") },
  { what: "navy chinos", item: piece("navy-chinos", "Navy chinos", "bottom", "chino", "navy") },
  { what: "plain blue jeans", item: piece("blue-jeans", "Blue jeans", "bottom", "jeans", "blue") },
  { what: "a plain white t-shirt", item: piece("white-tee", "White t-shirt", "top", "t_shirt", "white") },
  { what: "a plain black t-shirt", item: piece("black-tee", "Black t-shirt", "top", "t_shirt", "black") },
  { what: "a white button-up shirt", item: piece("white-shirt", "White button-up shirt", "top", "button_up_shirt", "white") },
  { what: "a navy polo shirt", item: piece("navy-polo", "Navy polo shirt", "top", "polo_shirt", "navy") },
];

const bestScore = (garments, occasion, profile) => {
  const r = generateOutfits({ garments, context: occasion.context, profile, limit: 1 });
  return r[0] ? r[0].score : 0;
};

// Skip a suggestion when the closet already has something just like it (same type and colour).
const alreadyOwned = (garments, cand) => {
  const c = getFeatures(cand);
  return garments.some((g) => {
    const f = getFeatures(g);
    return f.family === c.family && (g.type || "") === cand.type && f.colors?.[0]?.name === c.colors?.[0]?.name;
  });
};

export function worthAdding(garments, profile, { minGain = 0.12 } = {}) {
  const have = (garments || []).filter((g) => (g.status || "available") === "available");
  if (!have.length) return null;
  const size = profile?.usualSize;
  const baseline = OCCASIONS.map((o) => bestScore(have, o, profile));
  const ranked = [];
  for (const cand of CANDIDATES) {
    if (alreadyOwned(have, cand.item)) continue;
    const withIt = [...have, size ? { ...cand.item, size } : cand.item];
    const gains = OCCASIONS.map((o, i) => ({ id: o.id, label: o.label, gain: bestScore(withIt, o, profile) - baseline[i] }));
    const total = gains.reduce((s, g) => s + Math.max(0, g.gain), 0);
    ranked.push({ what: cand.what, total, gains });
  }
  ranked.sort((a, b) => b.total - a.total || a.what.localeCompare(b.what));
  const top = ranked[0];
  if (!top || top.total < minGain) return null;
  const helped = top.gains.filter((g) => g.gain >= 0.03).sort((a, b) => b.gain - a.gain).slice(0, 2).map((g) => g.label.toLowerCase());
  return { what: top.what, occasions: helped, text: `${top.what.charAt(0).toUpperCase()}${top.what.slice(1)} would improve your outfits${helped.length ? ` for ${helped.join(" and ")}` : ""}.` };
}
