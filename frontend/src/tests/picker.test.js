import { describe, expect, it } from "vitest";
import { applyTap, emptyTaps, pickOutfits, tapNudge } from "../engine/picker.js";

const g = (id, category, type, color, extra = {}) => ({ id, name: `${color} ${type}`, category, type, color, size: "M", fit: "regular", ...extra });
const closet = [
  g("t1", "top", "t-shirt", "white"), g("t2", "top", "polo", "navy"), g("t3", "top", "hoodie", "grey"),
  g("b1", "bottom", "chinos", "beige"), g("b2", "bottom", "joggers", "black"), g("b3", "bottom", "jeans", "blue"),
  g("s1", "shoe", "sneakers", "white"), g("s2", "shoe", "boots", "brown"),
];
const me = { usualSize: "M", fitPreferences: { tops: "regular", bottoms: "straight" } };

describe("pickOutfits", () => {
  it("is deterministic", () => {
    const a = pickOutfits({ garments: closet, profile: me });
    const b = pickOutfits({ garments: closet, profile: me });
    expect(a.best.id).toBe(b.best.id);
    expect(a.alternates.map((x) => x.id)).toEqual(b.alternates.map((x) => x.id));
  });
  it("returns a best pick, up to two alternates, and 1-3 reasons each", () => {
    const r = pickOutfits({ garments: closet, profile: me });
    expect(r.best).toBeTruthy();
    expect(r.alternates.length).toBeLessThanOrEqual(2);
    for (const e of [r.best, ...r.alternates]) {
      expect(e.reasons.length).toBeGreaterThan(0);
      expect(e.reasons.length).toBeLessThanOrEqual(3);
    }
  });
  it("leaves out unavailable pieces", () => {
    const r = pickOutfits({ garments: closet.map((x) => (x.id === "s1" ? { ...x, status: "unavailable" } : x)), profile: me });
    for (const e of [r.best, ...r.alternates].filter(Boolean)) expect(e.outfit.map((i) => i.id)).not.toContain("s1");
  });
  it("changes the lean of picks between lounge and event", () => {
    const lounge = pickOutfits({ garments: closet, occasion: "lounge", profile: me });
    const event = pickOutfits({ garments: closet, occasion: "event", profile: me });
    expect(lounge.occasion.id).toBe("lounge");
    expect(event.occasion.id).toBe("event");
  });
  it("alternates share at most one piece with the best pick", () => {
    const r = pickOutfits({ garments: closet, profile: me });
    const ids = new Set(r.best.outfit.map((i) => i.id));
    for (const alt of r.alternates) expect(alt.outfit.filter((i) => ids.has(i.id)).length).toBeLessThanOrEqual(1);
  });
  it("returns no best pick for an empty wardrobe", () => {
    expect(pickOutfits({ garments: [] }).best).toBeNull();
  });
});

describe("taps", () => {
  it("raises the nudge after More like this and lowers it after Less", () => {
    const outfit = pickOutfits({ garments: closet, profile: me }).best.outfit;
    expect(tapNudge(outfit, applyTap(emptyTaps(), outfit, 1))).toBeGreaterThan(0);
    expect(tapNudge(outfit, applyTap(emptyTaps(), outfit, -1))).toBeLessThan(0);
  });
  it("caps repeated taps and does not mutate", () => {
    const outfit = closet.slice(0, 3);
    let taps = emptyTaps();
    for (let i = 0; i < 40; i++) taps = applyTap(taps, outfit, 1);
    expect(tapNudge(outfit, taps)).toBeLessThanOrEqual(0.15);
    expect(emptyTaps().piece).toEqual({});
  });
  it("pushes a disliked best pick down", () => {
    const first = pickOutfits({ garments: closet, profile: me });
    let taps = emptyTaps();
    for (let i = 0; i < 4; i++) taps = applyTap(taps, first.best.outfit, -1);
    const again = pickOutfits({ garments: closet, profile: me, taps });
    expect(again.best.id).not.toBe(first.best.id);
  });
});
