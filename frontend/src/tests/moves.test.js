import { describe, expect, it } from "vitest";
import { bestMoves } from "../engine/moves.js";
import { pickOutfits } from "../engine/picker.js";

const me = { usualSize: "M", fitPreferences: { tops: "regular", bottoms: "straight" } };
const g = (id, category, type, color, extra = {}) => ({ id, name: `${color} ${type}`, category, type, color, size: "M", fit: "regular", ...extra });
const shoes = g("s", "shoe", "sneakers", "white");
const straight = g("b", "bottom", "chinos", "beige");
const baggy = g("b", "bottom", "joggers", "black", { fit: "oversized" });

describe("styling moves", () => {
  it("plain outfit that already fits needs no moves", () => {
    const r = bestMoves([g("t", "top", "t-shirt", "white"), straight, shoes], me);
    expect(r.moves).toEqual([]);
  });
  it("lets a top two sizes up work on purpose when the bottom is straighter", () => {
    const outfit = [g("t", "top", "t-shirt", "white", { size: "XL" }), straight, shoes];
    const r = bestMoves(outfit, me);
    expect(r.moves).toContain("oversized");
    expect(r.fit.blocked).toBe(false);
  });
  it("does not allow that when the bottom is also baggy", () => {
    const outfit = [g("t", "top", "t-shirt", "white", { size: "XL" }), baggy, shoes];
    const r = bestMoves(outfit, me);
    expect(r.moves).not.toContain("oversized");
    expect(r.fit.blocked).toBe(true);
  });
  it("tucks a long shirt but never a hoodie", () => {
    const longShirt = g("t", "top", "shirt", "white", { size: "L", fit_check: { hem: "thigh" } });
    expect(bestMoves([longShirt, straight, shoes], me).moves.some((m) => m.includes("tuck"))).toBe(true);
    const hoodie = g("t", "top", "hoodie", "grey", { size: "L", fit_check: { hem: "thigh" } });
    expect(bestMoves([hoodie, straight, shoes], me).moves.some((m) => m.includes("tuck"))).toBe(false);
  });
  it("shows the how-to as the first reason in the picker", () => {
    const closet = [g("t", "top", "t-shirt", "white", { size: "XL" }), straight, shoes];
    const r = pickOutfits({ garments: closet, profile: me });
    expect(r.best.moves.length).toBeGreaterThan(0);
    expect(r.best.reasons[0]).toMatch(/Wear the roomy|Tuck|Half-tuck|Roll/);
  });
});
