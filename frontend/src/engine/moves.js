// Styling moves: ways of WEARING a garment that change how well it works, so a shirt that is a size or two
// big is not simply rejected. For each outfit the engine tries every allowed combination of moves on the main
// top, scores the outfit with each, and keeps the best. The winning moves are shown as instructions
// ("Tuck the shirt into the chinos").
//
//   tuck       hem stops mattering; but a very roomy shirt bunches at the waist (penalty)
//   half-tuck  front tuck, casual only; forgives a long hem a little less than a full tuck
//   roll       rolling the sleeves hides ~3 cm of excess
//   oversized  judge the roomy top as an intentional oversized shape, but ONLY if the bottom is not also
//              baggy, because one big piece needs a straighter one to balance it
import { scoringConfig } from "../data/scoringConfig.js";
import { estimateEase } from "./fitEstimate.js";
import { outfitFit } from "./fitEstimate.js";
import { getFeatures, lc, mean } from "./garmentFeatures.js";
import { tuckHelpsProportions } from "./body.js";

const F = scoringConfig.fit;
const NO_TUCK = /hoodie|sweatshirt|sweater|jumper|knit|cardigan|jersey|kaftan|senator|agbada|native|buba|fleece|puffer|jacket|coat/;
const TUCKABLE = /shirt|polo|tee|t-shirt|henley|blouse/;
const SLEEVES = /shirt|overshirt|sweatshirt|hoodie|polo|henley|tee|t-shirt/;
const MOVE_COST = 0.01; // prefer the simplest way of wearing it when scores tie

const textOf = (item) => lc(`${item.name ?? ""} ${item.type ?? ""} ${item.subtype ?? ""}`);

export const MOVE_LABELS = {
  tuck: (top, bottom) => `Tuck the ${top.name} into the ${bottom.name}.`,
  "half-tuck": (top) => `Half-tuck the ${top.name}: front only.`,
  roll: () => "Roll the sleeves up.",
  oversized: (top, bottom) => `Wear the roomy ${top.name} on purpose: the ${bottom.name} is straighter, which balances it.`,
};

// Hem-length score implied by how big the top is when the user gave no hem tap.
function inferredHem(ease, hi) {
  if (ease === null) return undefined;
  if (ease > hi + 16) return 0.4;
  if (ease > hi + 8) return 0.7;
  return undefined;
}

export function bestMoves(outfit, profile) {
  const top = outfit.find((item) => getFeatures(item)?.family === "top");
  const bottom = outfit.find((item) => getFeatures(item)?.family === "bottom");
  const base = outfitFit(outfit, profile);
  if (!top || !base) return base ? { moves: [], fit: base } : null;

  const text = textOf(top);
  const estimate = estimateEase(top, profile);
  const ease = estimate ? estimate.ease : null;
  const hi = F.bands.top.regular[1];
  const clothesFormality = mean(outfit.filter((i) => ["top", "bottom", "outerwear"].includes(getFeatures(i)?.family)).map((i) => getFeatures(i).formality));
  const casual = clothesFormality === null || clothesFormality < 0.6;
  const bottomVolume = bottom ? getFeatures(bottom).volume : null;

  const hemChoices = [{ id: null, adj: { hem: inferredHem(ease, hi) } }];
  if (bottom && TUCKABLE.test(text) && !NO_TUCK.test(text)) {
    const bunch = ease !== null && ease > hi + 14 ? 0.08 : 0;
    // Someone who said they have a longer torso or shorter legs gets a small bonus for tucking (it lengthens the leg line).
    const bonus = tuckHelpsProportions(profile) ? 0.02 : 0;
    hemChoices.push({ id: "tuck", adj: { hem: 0.95, penalty: bunch - bonus } });
    if (casual) hemChoices.push({ id: "half-tuck", adj: { hem: 0.85, penalty: bunch / 2 } });
  }
  const rollChoices = ease !== null && ease > hi && SLEEVES.test(text) ? [false, true] : [false];
  const oversizedChoices = ease !== null && ease > hi + 6 && casual && bottomVolume !== null && bottomVolume <= 0.65 ? [false, true] : [false];

  let best = { moves: [], fit: base, score: -1 };
  for (const hem of hemChoices) {
    for (const roll of rollChoices) {
      for (const oversized of oversizedChoices) {
        const adj = { ...hem.adj };
        if (roll) adj.easeShift = 3;
        if (oversized) adj.wantIntent = "oversized";
        const fit = outfitFit(outfit, profile, { [top.id]: adj });
        const moves = [hem.id, roll ? "roll" : null, oversized ? "oversized" : null].filter(Boolean);
        const score = fit.score - MOVE_COST * moves.length;
        if (score > best.score + 1e-9) best = { moves, fit, score };
      }
    }
  }
  // A move only counts if it actually helps; otherwise report the plain outfit.
  if (best.fit.score <= base.score + 0.005) return { moves: [], fit: base };
  return { moves: best.moves, fit: best.fit };
}

export const describeMoves = (moves, outfit) => {
  const top = outfit.find((item) => getFeatures(item)?.family === "top");
  const bottom = outfit.find((item) => getFeatures(item)?.family === "bottom");
  return moves.map((id) => MOVE_LABELS[id]?.(top || {}, bottom || {})).filter(Boolean);
};
