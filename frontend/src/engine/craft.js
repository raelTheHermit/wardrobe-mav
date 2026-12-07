// General outfit-building rules that apply whatever the look. Each rule is a small, explainable
// check drawn from menswear guides (see README "Looks and craft rules").
import { clamp01, getFeatures, lc, mean, round } from "./garmentFeatures.js";

const LOUD = new Set(["red", "orange", "yellow", "pink", "purple", "mustard", "terracotta", "teal"]);
const FORMAL_SHOE = /oxford|derby|loafer|brogue|monk|dress shoe/;
const CASUAL_SHOE = /sneaker|trainer|slide|sandal|flip|running|crocs/;

// A "statement piece" is anything that draws the eye: a loud colour or a bold pattern.
function isStatement(f) {
  const loud = f.colors?.some((c) => LOUD.has(c.name));
  const bold = ["print", "floral", "checked"].includes(f.pattern);
  return f.family !== "accessory" && (loud || bold);
}

// Colour lightness 0 (dark) .. 1 (light) by colour name; unknown = null.
const LIGHT = { white: 0.95, ivory: 0.93, cream: 0.9, beige: 0.8, stone: 0.7, khaki: 0.65, tan: 0.6, lightblue: 0.8, grey: 0.5, yellow: 0.8, pink: 0.75 };
const DARK = new Set(["black", "charcoal", "navy", "brown", "wine", "forest", "indigo"]);
const lightOf = (f) => {
  const name = f.colors?.[0]?.name;
  if (!name) return null;
  if (name in LIGHT) return LIGHT[name];
  return DARK.has(name) ? 0.1 : 0.45;
};

export function craftDetail(outfit) {
  if (!Array.isArray(outfit) || !outfit.length) return null;
  const feats = outfit.map(getFeatures);
  const checks = [];

  // One statement at a time: two loud things compete, three look chaotic.
  const statements = feats.filter(isStatement).length;
  checks.push({
    id: "statement",
    score: statements <= 1 ? 1 : statements === 2 ? 0.6 : 0.25,
    good: statements <= 1,
    text: statements === 0 ? "calm and easy to wear" : statements === 1 ? "one standout piece, everything else quiet" : "more than one loud piece competes for attention",
  });

  const shoeIdx = feats.findIndex((f) => f.family === "footwear");
  const bottomIdx = feats.findIndex((f) => f.family === "bottom");
  // Judge the outfit by its clothes, not its shoes, or the shoe would excuse itself.
  const avgFormality = mean(feats.filter((f) => ["top", "bottom", "onepiece", "outerwear"].includes(f.family)).map((f) => f.formality));
  if (shoeIdx >= 0 && avgFormality !== null) {
    const text = lc(`${outfit[shoeIdx].name} ${outfit[shoeIdx].type} ${outfit[shoeIdx].subtype}`);
    // Dressy outfit in sneakers, or lounge outfit in dress shoes, looks like a mistake.
    let score = 1;
    let note = null;
    if (CASUAL_SHOE.test(text) && avgFormality > 0.65) { score = 0.4; note = "sneakers or sandals undercut a dressy outfit"; }
    else if (FORMAL_SHOE.test(text) && avgFormality < 0.25) { score = 0.5; note = "dress shoes feel out of place with something this relaxed"; }
    else if (FORMAL_SHOE.test(text) && avgFormality >= 0.45) note = "shoes match the dressiness";
    checks.push({ id: "shoe-formality", score, good: score >= 0.9, text: note });
  }

  // For smarter outfits, the shoe should be the darkest thing; a pale shoe under dark trousers breaks the line.
  if (shoeIdx >= 0 && bottomIdx >= 0 && avgFormality !== null && avgFormality >= 0.6) {
    const shoe = lightOf(feats[shoeIdx]);
    const trouser = lightOf(feats[bottomIdx]);
    if (shoe !== null && trouser !== null) {
      const paleOnDark = shoe - trouser > 0.5;
      checks.push({ id: "shoe-dark", score: paleOnDark ? 0.55 : 1, good: !paleOnDark, text: paleOnDark ? "a pale shoe under dark trousers breaks the leg line" : "shoes are no lighter than the trousers" });
    }
  }

  // Outerwear that is far lighter than the top reads as a heavy block on top.
  const outer = feats.findIndex((f) => f.family === "outerwear");
  const top = feats.findIndex((f) => f.family === "top");
  if (outer >= 0 && top >= 0) {
    const gap = Math.abs((feats[outer].volume ?? 0.5) - (feats[top].volume ?? 0.5));
    checks.push({ id: "layers", score: clamp01(1 - Math.max(0, gap - 0.3) / 0.4), good: gap <= 0.3, text: gap <= 0.3 ? "layers are a similar size, so they sit well together" : "the layer and the top are very different sizes" });
  }

  const score = mean(checks.map((c) => c.score));
  return { score: round(score), checks };
}
