// General outfit-building rules that apply whatever the look. Each rule is a small, explainable
// check drawn from menswear guides (see README "Looks and craft rules").
import { clamp01, getFeatures, lc, mean, round } from "./garmentFeatures.js";
import { COLLAR_ALLOWANCE_IN, NECK_IN_BY_SIZE, HALF_SHOULDER_CM, SLEEVE_CB_CM, TROUSER_INSEAM_CM, TROUSER_LENGTH_ADJUST_CM } from "../data/typicalSizes.js";
import { normalizeSize } from "./fitEstimate.js";
import { wearer } from "./body.js";

const BUTTON_UP = /button.?up|button.?down|dress.?shirt|oxford shirt/;

const LOUD = new Set(["red", "orange", "yellow", "pink", "purple", "mustard", "terracotta", "teal"]);
const FORMAL_SHOE = /oxford|derby|loafer|brogue|monk|dress shoe/;
const CASUAL_SHOE = /sneaker|trainer|slide|sandal|flip|running|croc/;
// Rubber clogs and slides read as beachwear sooner than leather sandals do.
const RUBBER_SHOE = /croc|slide|flip/;

// A "statement piece" is anything that draws the eye: a loud colour or a bold pattern.
const NEUTRAL = new Set(["black", "white", "grey", "charcoal", "navy", "ivory", "cream", "beige", "brown"]);
const rawText = (item) => lc(`${item.name} ${item.pattern} ${item.graphic_or_print || ""}`);
const isGraphic = (item) => /graphic|logo|typography|lettering/.test(rawText(item));
const TRADITIONAL = /tunic|african|ankara|kaftan|agbada|traditional|dashiki/;

function isStatement(f, item) {
  const loud = f.colors?.some((c) => LOUD.has(c.name));
  // A graphic on a plain dark or neutral base (a black logo tee) is quiet; it only competes with another graphic.
  const quietGraphic = item && isGraphic(item) && NEUTRAL.has(f.colors?.[0]?.name);
  const bold = !quietGraphic && ["print", "floral", "checked"].includes(f.pattern);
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

export function craftDetail(outfit, profile) {
  if (!Array.isArray(outfit) || !outfit.length) return null;
  const feats = outfit.map(getFeatures);
  const checks = [];

  // Size-and-length checks. They use the wearer's measurements when given and typical ones for their height
  // otherwise, and the garment's own measurement when given (item.measurements) and the size label's typical one
  // otherwise. Only clear gaps are flagged, because typical numbers are averages.
  const body = wearer(profile);
  const text = (i) => lc(`${i.name} ${i.type} ${i.subtype}`);

  // Collar: a button-up whose collar is much bigger than the neck gapes when buttoned.
  const shirt = outfit.find((i) => BUTTON_UP.test(text(i)) && !TRADITIONAL.test(rawText(i)));
  const size = shirt && normalizeSize(shirt.size);
  const collarIn = shirt?.measurements?.collarIn ?? (size && NECK_IN_BY_SIZE[size] ? NECK_IN_BY_SIZE[size] + COLLAR_ALLOWANCE_IN : null);
  if (shirt && body.neckCm && collarIn) {
    const room = collarIn - body.neckCm / 2.54;
    if (room > 2.5) {
      checks.push({ id: "collar", score: clamp01(1 - (room - 2.5) / 5), good: false, text: `the ${shirt.name} collar has about ${round(room, 1)} in of spare room, so it gapes when buttoned (wear it open or leave the top button undone)` });
    }
  }

  // Sleeves: long sleeves that run well past the wrist, or stop short of it.
  const sleeved = outfit.find((i) => getFeatures(i).family === "top" && !/short|sleeveless|tank|tee|t-shirt|polo/.test(text(i)));
  const sleeveSize = sleeved && normalizeSize(sleeved.size);
  const sleeveCm = sleeved?.measurements?.sleeveCm ? sleeved.measurements.sleeveCm + HALF_SHOULDER_CM : sleeveSize ? SLEEVE_CB_CM[sleeveSize] : null;
  if (sleeved && sleeveCm && body.sleeveCm) {
    const gap = sleeveCm - body.sleeveCm;
    const how = body.sleeveSource === "measured" ? "" : " (based on typical arm length for your height)";
    if (gap > 5) checks.push({ id: "sleeve", score: clamp01(1 - (gap - 5) / 12), good: false, text: `the ${sleeved.name} sleeves run about ${Math.round(gap)} cm past your wrist, so roll them${how}` });
    else if (gap < -4) checks.push({ id: "sleeve", score: clamp01(1 - (-gap - 4) / 8), good: false, text: `the ${sleeved.name} sleeves stop about ${Math.round(-gap)} cm short of your wrist${how}` });
  }

  // Trouser length: the hem should reach the ankle. Shorts and traditional wear are skipped.
  const trouser = outfit.find((i) => getFeatures(i).family === "bottom" && !/short|skirt/.test(text(i)));
  if (trouser && body.inseamCm) {
    const adjust = Object.entries(TROUSER_LENGTH_ADJUST_CM).find(([k]) => text(trouser).includes(k))?.[1] || 0;
    const inseam = trouser.measurements?.inseamCm ?? TROUSER_INSEAM_CM + adjust;
    const gap = inseam - body.inseamCm;
    const how = body.inseamSource === "measured" && trouser.measurements?.inseamCm ? "" : " (typical length, so check the label)";
    if (gap < -5) checks.push({ id: "trouser-length", score: clamp01(1 + (gap + 5) / 12), good: false, text: `the ${trouser.name} will stop about ${Math.round(-gap)} cm above your ankle${how}` });
    else if (gap > 6) checks.push({ id: "trouser-length", score: clamp01(1 - (gap - 6) / 14), good: false, text: `the ${trouser.name} will be about ${Math.round(gap)} cm too long and pool at your shoes; hem or cuff them${how}` });
  }

  // One statement at a time: two loud things compete, three look chaotic.
  const statements = feats.filter((f, i) => isStatement(f, outfit[i])).length;
  const graphics = outfit.filter(isGraphic).length;
  if (graphics >= 2) checks.push({ id: "graphics", score: 0.5, good: false, text: "two graphic pieces compete" });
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
    if (CASUAL_SHOE.test(text) && avgFormality > (RUBBER_SHOE.test(text) ? 0.45 : 0.65)) { score = 0.4; note = "sneakers or sandals undercut a dressy outfit"; }
    else if (FORMAL_SHOE.test(text) && avgFormality < 0.25) { score = 0.5; note = "dress shoes feel out of place with something this relaxed"; }
    else if (FORMAL_SHOE.test(text) && avgFormality >= 0.45) note = "shoes match the dressiness";
    checks.push({ id: "shoe-formality", score, good: score >= 0.9, text: note });
  }

  // Sportswear next to dress pieces (athletic polo with trousers, dress shirt with sweatpants) mixes two dress codes.
  const topF = feats.find((f) => f.family === "top");
  const botF = feats.find((f) => f.family === "bottom");
  const topItem = outfit[feats.indexOf(topF)];
  if (topF && botF && topF.formality != null && botF.formality != null && !TRADITIONAL.test(rawText(topItem) + " " + lc(topItem.type))) {
    const spread = Math.abs(topF.formality - botF.formality);
    checks.push({ id: "dress-code", score: clamp01(1 - Math.max(0, spread - 0.25) / 0.25), good: spread <= 0.3, text: spread <= 0.3 ? null : "the top and bottom are from different dress codes" });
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
