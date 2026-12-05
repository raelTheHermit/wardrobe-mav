import { describe, expect, it } from "vitest";
import { estimateEase, garmentFit, normalizeSize, outfitFit } from "../engine/fitEstimate.js";
import { generateOutfits } from "../engine/index.js";

const me = { usualSize: "M", fitPreferences: { tops: "regular", bottoms: "straight" } };
const top = (size, extra = {}) => ({ id: `t-${size}`, name: "Hoodie", category: "top", type: "hoodie", size, fit: "regular", color: "navy", ...extra });
const bottom = (size, extra = {}) => ({ id: `b-${size}`, name: "Sweatpants", category: "bottom", type: "sweatpants", size, fit: "regular", color: "grey", ...extra });
const shoes = { id: "s1", name: "Sneakers", category: "shoe", color: "white" };

describe("size labels", () => {
  it("normalises common spellings and rejects unknown sizes", () => {
    expect(normalizeSize("2xl")).toBe("XXL");
    expect(normalizeSize(" xl ")).toBe("XL");
    expect(normalizeSize("Custom")).toBeNull();
    expect(normalizeSize("")).toBeNull();
  });
});

describe("estimateEase", () => {
  it("is the intended ease when the garment is the wearer's usual size", () => {
    expect(estimateEase(top("M"), me).ease).toBeCloseTo(12);
  });
  it("adds the size-step difference when the garment is bigger than usual", () => {
    // regular band midpoint 12 + (XXL 129.5 - M 99.5) = 42
    expect(estimateEase(top("XXL"), me).ease).toBeCloseTo(42);
  });
  it("lets the feel tap override the size label", () => {
    const result = estimateEase(top("XXL", { fit_check: { feel: "comfortable" } }), me);
    expect(result.source).toBe("feel");
    expect(result.ease).toBe(13);
  });
  it("returns null without evidence instead of guessing", () => {
    expect(estimateEase(top("M"), {})).toBeNull();
    expect(estimateEase({ ...top("M"), size: "" }, me)).toBeNull();
    expect(estimateEase({ id: "a", name: "Belt", category: "accessory", size: "M" }, me)).toBeNull();
  });
});

describe("garmentFit", () => {
  it("scores a usual-size piece as good", () => {
    const fit = garmentFit(top("M"), me);
    expect(fit.verdict).toBe("good");
    expect(fit.score).toBe(1);
    expect(fit.blocked).toBe(false);
  });
  it("flags a piece several sizes up as far too big", () => {
    const fit = garmentFit(top("XL"), me);
    expect(fit.verdict).toBe("far too big");
    expect(fit.blocked).toBe(true);
  });
  it("is gentler one size up", () => {
    const fit = garmentFit(top("L"), me);
    expect(fit.blocked).toBe(false);
    expect(fit.score).toBeLessThan(1);
  });
  it("judges bottoms against the bottom bands", () => {
    expect(garmentFit(bottom("M"), me).verdict).toBe("good");
    expect(garmentFit(bottom("XL"), me).blocked).toBe(true);
  });
  it("lowers the score when a top's hem hangs very long", () => {
    const hip = garmentFit(top("M", { fit_check: { hem: "hip" } }), me).score;
    const knee = garmentFit(top("M", { fit_check: { hem: "knee" } }), me).score;
    expect(knee).toBeLessThan(hip);
  });
  it("respects a wearer who wants an oversized top", () => {
    const oversizedFan = { ...me, fitPreferences: { tops: "oversized", bottoms: "straight" } };
    expect(garmentFit(top("L", { fit: "oversized" }), oversizedFan).blocked).toBe(false);
  });
});

describe("outfitFit and ranking", () => {
  it("is null when nothing has fit evidence", () => {
    expect(outfitFit([top("M")], {})).toBeNull();
  });
  it("prefers pieces that fit and leaves out ones that are far too big", () => {
    const outfits = generateOutfits({ garments: [top("M"), top("XXL"), bottom("M"), shoes], profile: me, limit: 5 });
    expect(outfits.length).toBeGreaterThan(0);
    for (const entry of outfits) expect(entry.outfit.map((item) => item.id)).not.toContain("t-XXL");
    expect(outfits[0].fitWarning).toBe(false);
  });
  it("still returns the best of a bad lot, with a warning, when everything is far too big", () => {
    const outfits = generateOutfits({ garments: [top("XXL"), bottom("XXL"), shoes], profile: me, limit: 3 });
    expect(outfits.length).toBeGreaterThan(0);
    expect(outfits[0].fitWarning).toBe(true);
  });
});
