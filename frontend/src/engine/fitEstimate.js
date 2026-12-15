// Estimates how a garment fits the wearer from low-effort input, with no tape measure.
//
//   1. A "how does it feel on you?" tap on the garment  -> direct ease estimate (most trustworthy)
//   2. The garment's size label vs the wearer's usual size -> ease = intended ease + size-step difference
//
// Ease = garment circumference minus body circumference, in cm. Pieces with no evidence return null and
// are left out of the score instead of being guessed. All numbers live in scoringConfig.fit.
import { scoringConfig } from "../data/scoringConfig.js";
import { clamp01, getFeatures, lc, round } from "./garmentFeatures.js";

const F = scoringConfig.fit;
const FIT_FAMILIES = new Set(["top", "bottom", "onepiece", "outerwear"]);
const HEM_FAMILIES = new Set(["top", "bottom", "outerwear"]);
const FAMILY_WEIGHT = { top: 1, bottom: 1, onepiece: 1.2, outerwear: 0.6 };

const SIZE_ALIASES = {
  "2xl": "xxl",
  "3xl": "xxxl",
  xsmall: "xs",
  small: "s",
  medium: "m",
  large: "l",
  xlarge: "xl",
};

const INTENT_ALIASES = {
  fitted: "slim",
  slim: "slim",
  skinny: "slim",
  tailored: "slim",
  regular: "regular",
  straight: "regular",
  standard: "regular",
  relaxed: "relaxed",
  loose: "relaxed",
  wide: "relaxed",
  "wide-leg": "relaxed",
  oversized: "oversized",
  baggy: "oversized",
};

export function normalizeSize(value) {
  const key = lc(value).replace(/[^a-z0-9]/g, "");
  const size = (SIZE_ALIASES[key] || key).toUpperCase();
  return Object.hasOwn(F.sizeChestMid, size) ? size : null;
}

const kindOf = (family) => (family === "bottom" ? "bottom" : "top");
const shiftOf = (family) => (family === "outerwear" ? F.outerwearExtra : 0);

function bandFor(family, intent) {
  const table = F.bands[kindOf(family)];
  const [lo, hi] = table[intent] || table.regular;
  return [lo + shiftOf(family), hi + shiftOf(family)];
}

// The fit the garment was designed to have (its own label or subtype), not what the wearer wants.
export function intentOf(item) {
  const declared = lc(item?.fit_and_proportions?.apparent_fit || item?.fit);
  return INTENT_ALIASES[declared] || INTENT_ALIASES[lc(item?.subtype)] || "regular";
}

// The fit the wearer wants for this kind of garment (profile preference, default regular).
function wantedIntent(profile, kind) {
  const prefs = profile?.fitPreferences || {};
  return INTENT_ALIASES[lc(kind === "bottom" ? prefs.bottoms : prefs.tops)] || "regular";
}

export function estimateEase(item, profile) {
  const family = getFeatures(item)?.family;
  if (!FIT_FAMILIES.has(family)) return null;
  const kind = kindOf(family);

  const feelEase = F.feelEase[kind][lc(item.fit_check?.feel)];
  if (feelEase !== undefined) {
    return { ease: feelEase + shiftOf(family), source: "feel", confidence: 0.9 };
  }

  const garmentSize = normalizeSize(item.size);
  const usual = normalizeSize(
    kind === "bottom" ? profile?.usualBottomSize || profile?.usualSize : profile?.usualSize,
  );
  if (!garmentSize || !usual) return null;

  const [lo, hi] = bandFor(family, intentOf(item));
  const mids = F.sizeChestMid;
  return {
    ease: (lo + hi) / 2 + (mids[garmentSize] - mids[usual]),
    source: "label",
    confidence: 0.6,
  };
}

// adj lets a styling move change the judgement without changing the garment (see engine/moves.js):
//   hem        override the hem-length score (tucking removes a long-hem problem)
//   easeShift  cm to subtract from the estimated ease (rolled sleeves hide some excess)
//   wantIntent judge the garment against another intended fit (an oversized shape worn on purpose)
//   penalty    score deducted for the move's own cost (a tucked-in oversized shirt bunches at the waist)
export function garmentFit(item, profile, adj = {}) {
  const family = getFeatures(item)?.family;
  const raw = estimateEase(item, profile);
  const estimate = raw && adj.easeShift ? { ...raw, ease: raw.ease - adj.easeShift } : raw;
  const kind = kindOf(family);
  const hemScore = adj.hem !== undefined
    ? adj.hem
    : HEM_FAMILIES.has(family)
      ? (F.hemScore[kind][lc(item.fit_check?.hem)] ?? null)
      : null;
  if (!estimate && hemScore === null) return null;

  let easeScore = null;
  let verdict = "unknown";
  let blocked = false;
  if (estimate) {
    const [lo, hi] = bandFor(family, adj.wantIntent || wantedIntent(profile, kind));
    const distance =
      estimate.ease < lo ? lo - estimate.ease : estimate.ease > hi ? estimate.ease - hi : 0;
    easeScore = clamp01(1 - distance / F.tolerance);
    blocked = distance > F.hardMargin;
    if (distance === 0) verdict = "good";
    else if (estimate.ease > hi) verdict = blocked ? "far too big" : "a bit big";
    else verdict = blocked ? "far too small" : "a bit small";
  }

  const score =
    easeScore !== null && hemScore !== null ? 0.7 * easeScore + 0.3 * hemScore : (easeScore ?? hemScore);
  return {
    id: item.id,
    family,
    score: round(Math.max(0, score - (adj.penalty || 0))),
    ease: estimate ? round(estimate.ease, 1) : null,
    source: estimate?.source ?? "hem",
    verdict,
    blocked,
    hemScore,
  };
}

// null when nothing in the outfit has fit evidence, so the ranker skips the factor.
export function outfitFit(outfit, profile, adjById = {}) {
  const parts = (Array.isArray(outfit) ? outfit : [])
    .map((item) => garmentFit(item, profile, adjById[item.id]))
    .filter(Boolean);
  if (!parts.length) return null;
  let total = 0;
  let weight = 0;
  for (const part of parts) {
    const w = FAMILY_WEIGHT[part.family] ?? 1;
    total += part.score * w;
    weight += w;
  }
  return {
    score: round(total / weight),
    blocked: parts.some((part) => part.blocked),
    items: parts,
  };
}
