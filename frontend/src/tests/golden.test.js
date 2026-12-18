// Golden set: outfits judged by a person (not by the engine) from Rael's real wardrobe.
// For each occasion, every "good" outfit must outrank every "bad" one. A blocked outfit counts as
// the lowest score possible. "disputed"/open outfits are not asserted.
import { describe, expect, it } from "vitest";
import golden from "../engine/__golden__/golden.json";
import wardrobe from "../engine/__golden__/wardrobe.json";
import { normalizeGarments } from "../engine/validation.js";
import { rankOutfit } from "../engine/ranker.js";
import { OCCASIONS } from "../engine/picker.js";

const OCCASION_FOR = { home: "lounge", court: "everyday", everyday: "everyday", church: "event" };
// Rael likes a relaxed fit on both tops and bottoms (sweatpants, wide trousers, joggers), and L fits him comfortably.
const profile = { usualSize: "L", height: 183, heightUnit: "cm", fitPreferences: { tops: "relaxed", bottoms: "relaxed" }, measurements: [{ name: "neckCircumference", value: 13.84, unit: "in" }] };

// Availability is ignored on purpose: a dirty shirt is still a good or bad outfit.
const items = (wardrobe.items || wardrobe.garments).map((i) => ({ ...i, status: "available" }));
const byId = Object.fromEntries(normalizeGarments(items).map((g) => [g.id, g]));

function scoreOf(outfit) {
  const pieces = outfit.pieces.map((id) => byId[id]);
  expect(pieces.every(Boolean), `${outfit.id} has a missing garment`).toBe(true);
  const context = OCCASIONS.find((o) => o.id === OCCASION_FOR[outfit.occasion]).context;
  const r = rankOutfit(pieces, context, {}, [], profile);
  return r.blocked || r.fitBlocked ? -1 : r.score;
}

const confirmed = golden.outfits.filter((o) => o.status === "confirmed");
const groups = [...new Set(confirmed.map((o) => o.occasion))];

describe("golden outfit set", () => {
  it("only references garments that exist in the wardrobe", () => {
    for (const o of golden.outfits) for (const id of o.pieces) expect(byId[id], `${o.id}: ${id}`).toBeTruthy();
  });

  for (const occasion of groups) {
    it(`ranks every good ${occasion} outfit above every bad one`, () => {
      const rows = confirmed.filter((o) => o.occasion === occasion).map((o) => ({ ...o, score: scoreOf(o) }));
      const goods = rows.filter((r) => r.verdict === "good");
      const bads = rows.filter((r) => r.verdict === "bad");
      const worstGood = goods.reduce((a, b) => (b.score < a.score ? b : a));
      const bestBad = bads.length ? bads.reduce((a, b) => (b.score > a.score ? b : a)) : null;
      if (bestBad) {
        expect(worstGood.score, `${worstGood.id} (good, ${worstGood.score}) should beat ${bestBad.id} (bad, ${bestBad.score})`).toBeGreaterThan(bestBad.score);
      }
    });
  }

  it("gets at least 95% of good-versus-bad pairs right within each occasion", () => {
    // Scores are only comparable inside one occasion, because each occasion judges formality differently.
    const rows = confirmed.map((o) => ({ ...o, score: scoreOf(o) }));
    let right = 0, total = 0;
    for (const g of rows.filter((r) => r.verdict === "good"))
      for (const b of rows.filter((r) => r.verdict === "bad" && r.occasion === g.occasion)) { total += 1; if (g.score > b.score) right += 1; }
    expect(right / total).toBeGreaterThanOrEqual(0.95);
  });
});
