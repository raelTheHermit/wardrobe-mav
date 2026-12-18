// Explains one outfit in full for the detail screen. Same numbers that ranked it, no new opinions.
import { getFeatures } from "./garmentFeatures.js";
import { describeMoves } from "./moves.js";
import { tuckHelpsProportions } from "./body.js";

const TAGS = {
  good: { tag: "Good fit", tone: "good" },
  "a bit big": { tag: "A little roomy", tone: "warn" },
  "far too big": { tag: "Very roomy", tone: "bad" },
  "a bit small": { tag: "A little snug", tone: "warn" },
  "far too small": { tag: "Too small", tone: "bad" },
};

// One row per piece: how it fits and what job it does in the outfit.
export function pieceNotes(entry) {
  const fitById = Object.fromEntries((entry.fit?.items || []).map((f) => [f.id, f]));
  return (entry.outfit || []).map((item) => {
    const f = getFeatures(item);
    const fit = fitById[item.id];
    const t = (fit && TAGS[fit.verdict]) || null;
    const size = item.size ? `Size ${item.size}. ` : "";
    let note;
    if (fit && t?.tone === "good") note = `${size}Sits close to the fit you want.`;
    else if (fit && t) note = `${size}${fit.verdict === "a bit big" || fit.verdict === "far too big" ? "Bigger on you than the fit you chose" : "Tighter on you than the fit you chose"}.`;
    else if (f.family === "footwear") note = "Shoes: they set how dressy the whole outfit feels.";
    else note = `${size}Not enough size information to judge the fit.`.trim();
    return { id: item.id, name: item.name, hex: item.hex, image_path: item.image_path, note, tag: t?.tag || (f.family === "footwear" ? "Shoes" : "Fit unknown"), tone: t?.tone || "neutral" };
  });
}

// Labelled reasons: Colour, Fit and proportion, Occasion, Your style, Detail. Only sections with something to say.
export function explainSections(entry, { occasion, styleLabel, nudge = 0, profile } = {}) {
  const items = entry.outfit || [];
  const b = entry.breakdown || {};
  const out = [];

  const colors = items.flatMap((i) => getFeatures(i)?.colors || []);
  const chromatic = [...new Set(colors.filter((c) => !c.neutral).map((c) => c.name))];
  if (b.compatibility != null) {
    let body;
    if (b.compatibility >= 0.65) body = !chromatic.length ? "All neutral colours, so everything goes together without effort." : chromatic.length === 1 ? `One colour (${chromatic[0]}) against neutrals keeps it easy to get right.` : `${chromatic.slice(0, 2).join(" and ")} sit well together.`;
    else body = chromatic.length > 2 ? "Several strong colours at once. It can work, but it is the hardest kind of outfit to get right." : "The colours are fine together but nothing ties them up.";
    out.push({ head: "Colour", body });
  }

  const how = describeMoves(entry.moves || [], items);
  const off = (entry.fit?.items || []).filter((f) => f.verdict !== "good" && f.verdict !== "unknown");
  const fitBits = [...how];
  if ((entry.moves || []).some((m) => m === "tuck" || m?.id === "tuck") && tuckHelpsProportions(profile)) fitBits.push("Tucking also makes your legs look longer.");
  if (entry.fit?.items?.length) fitBits.push(off.length ? `${items.find((i) => i.id === off[0].id)?.name || "A piece"} runs ${off[0].verdict.replace("far ", "")} on you, so it is the weak spot.` : "Every piece is close to the fit you want.");
  if (fitBits.length) out.push({ head: "Fit and proportion", body: fitBits.join(" ") });

  if (b.context != null && occasion) out.push({ head: "Occasion", body: b.context >= 0.7 ? `Every piece sits at the right dressiness for ${occasion.label.toLowerCase()}.` : `A few pieces are dressier or more casual than ${occasion.label.toLowerCase()} calls for.` });

  if (styleLabel && b.aesthetic != null) out.push({ head: "Your style", body: b.aesthetic >= 0.7 ? `Fits the ${styleLabel} look: ${entry.look?.notes?.[0] || "colours and pieces suit it"}.` : `Not a perfect ${styleLabel} match: ${entry.look?.notes?.[0] || "some pieces are off for that look"}.` });

  const checks = (entry.craft?.checks || []).filter((c) => c.text);
  const bads = checks.filter((c) => !c.good).slice(0, 2);
  const bad = bads.length ? { text: bads.map((c) => c.text.charAt(0).toUpperCase() + c.text.slice(1)).join(". ").replace(/\.$/, "") } : null;
  const good = checks.find((c) => c.good && c.id !== "shoe-formality");
  if (bad) out.push({ head: "Watch out", body: bad.text.charAt(0).toUpperCase() + bad.text.slice(1) + "." });
  else if (good) out.push({ head: "Details", body: good.text.charAt(0).toUpperCase() + good.text.slice(1) + "." });

  if (nudge > 0.01) out.push({ head: "Your taps", body: "Close to looks you tapped “More like this” on." });
  return out;
}
