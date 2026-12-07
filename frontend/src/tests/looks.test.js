import { describe, expect, it } from "vitest";
import { LOOKS, getLook } from "../data/looks.js";
import { lookMatchDetail } from "../engine/lookMatch.js";
import { craftDetail } from "../engine/craft.js";
import { pickOutfits } from "../engine/picker.js";
import { scoringConfig } from "../data/scoringConfig.js";

const g = (id, category, type, color, extra = {}) => ({ id, name: `${color} ${type}`, category, type, color, size: "M", fit: "regular", ...extra });
const oldMoney = [g("t", "top", "polo", "navy", { material: "cotton" }), g("b", "bottom", "chinos", "beige", { material: "cotton" }), g("s", "shoe", "loafers", "brown", { material: "leather" })];
const street = [g("t", "top", "hoodie", "black", { fit: "oversized" }), g("b", "bottom", "joggers", "black", { fit: "oversized" }), g("s", "shoe", "sneakers", "white")];

describe("looks catalogue", () => {
  it("has unique ids and uses only colours the engine knows", () => {
    const ids = LOOKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known = new Set(Object.keys(scoringConfig.colorPalette).concat(["camel"]));
    for (const look of LOOKS) for (const c of [...(look.core || []), ...(look.accent || [])]) expect(known.has(c), `${look.id}: ${c}`).toBe(true);
  });
  it("covers old money and alté", () => {
    expect(getLook("old-money")).toBeTruthy();
    expect(getLook("alte")).toBeTruthy();
  });
});

describe("lookMatchDetail", () => {
  it("scores a loafer-and-chino outfit higher for old money than for streetwear", () => {
    expect(lookMatchDetail(oldMoney, "old-money").score).toBeGreaterThan(lookMatchDetail(oldMoney, "streetwear").score);
  });
  it("scores a hoodie-and-joggers outfit higher for streetwear than for old money", () => {
    expect(lookMatchDetail(street, "streetwear").score).toBeGreaterThan(lookMatchDetail(street, "old-money").score);
  });
  it("penalises synthetic fabric for old money", () => {
    const poly = [{ ...oldMoney[0], material: "polyester" }, oldMoney[1], oldMoney[2]];
    expect(lookMatchDetail(poly, "old-money").score).toBeLessThan(lookMatchDetail(oldMoney, "old-money").score);
  });
  it("returns null for an unknown look", () => {
    expect(lookMatchDetail(oldMoney, "nope")).toBeNull();
  });
});

describe("craftDetail", () => {
  it("flags two loud pieces", () => {
    const loud = [g("t", "top", "tee", "orange"), g("b", "bottom", "jeans", "red"), g("s", "shoe", "sneakers", "white")];
    const calm = [g("t", "top", "tee", "orange"), g("b", "bottom", "jeans", "navy"), g("s", "shoe", "sneakers", "white")];
    expect(craftDetail(loud).score).toBeLessThan(craftDetail(calm).score);
  });
  it("flags sneakers with a dressy outfit", () => {
    const dressy = [g("t", "top", "dress shirt", "white"), g("b", "bottom", "dress trousers", "charcoal"), g("s", "shoe", "sneakers", "white")];
    expect(craftDetail(dressy).checks.some((c) => c.id === "shoe-formality" && !c.good)).toBe(true);
  });
});

describe("style lens in the picker", () => {
  const closet = [...oldMoney, ...street.map((x) => ({ ...x, id: `s-${x.id}` }))];
  it("changes what is picked between old money and streetwear", () => {
    const om = pickOutfits({ garments: closet, style: "old-money", styleLabel: "Old money" });
    const st = pickOutfits({ garments: closet, style: "streetwear", styleLabel: "Streetwear" });
    expect(om.best.id).not.toBe(st.best.id);
  });
});
