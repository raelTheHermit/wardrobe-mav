import { describe, expect, it } from "vitest";
import { worthAdding } from "../engine/gaps.js";
import { explainSections, pieceNotes } from "../engine/detail.js";
import { pickOutfits } from "../engine/picker.js";

const g = (id, category, type, color, extra = {}) => ({ id, name: `${color} ${type}`, category, type, color, size: "L", fit: "regular", ...extra });
const profile = { usualSize: "L", fitPreferences: { tops: "regular", bottoms: "regular" } };
const noShoes = [g("t1", "top", "t-shirt", "white"), g("t2", "top", "polo", "navy"), g("b1", "bottom", "chinos", "beige"), g("b2", "bottom", "jeans", "blue")];

describe("worthAdding", () => {
  it("suggests a top when the closet has trousers and shoes but no tops", () => {
    const noTops = [g("b1", "bottom", "chinos", "beige"), g("b2", "bottom", "jeans", "blue"), g("s1", "footwear", "sneakers", "white")];
    const r = worthAdding(noTops, profile);
    expect(r).toBeTruthy();
    expect(r.what).toMatch(/shirt|polo|t-shirt/);
  });
  it("is deterministic and returns null for an empty closet", () => {
    expect(worthAdding(noShoes, profile)).toEqual(worthAdding(noShoes, profile));
    expect(worthAdding([], profile)).toBeNull();
  });
  it("does not suggest what the closet already has", () => {
    const withWhite = [...noShoes, g("s1", "footwear", "sneakers", "white")];
    expect(worthAdding(withWhite, profile)?.what || "").not.toMatch(/white sneakers/);
  });
});

describe("outfit detail", () => {
  const closet = [...noShoes, g("s1", "footwear", "sneakers", "white")];
  const best = pickOutfits({ garments: closet, profile }).best;
  it("gives one note per piece and labelled sections", () => {
    expect(pieceNotes(best)).toHaveLength(best.outfit.length);
    const sections = explainSections(best, { occasion: { label: "Everyday" } });
    expect(sections.length).toBeGreaterThan(1);
    for (const s of sections) { expect(s.head).toBeTruthy(); expect(s.body).toBeTruthy(); }
  });
});
