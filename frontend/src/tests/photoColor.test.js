import { describe, expect, it } from "vitest";
import { dominantColors } from "../utils/photoColor.js";

// Build a w x h image: the centre box is `shirt`, everything else is `wall`.
function image(w, h, wall, shirt, box = 0.5) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const inside = Math.abs((x + 0.5) / w - 0.5) < box / 2 && Math.abs((y + 0.5) / h - 0.5) < box / 2;
    const c = inside ? shirt : wall;
    data.set([...c, 255], (y * w + x) * 4);
  }
  return data;
}

describe("dominantColors", () => {
  it("finds the garment colour and ignores a plain background", () => {
    const out = dominantColors(image(40, 40, [235, 232, 225], [122, 34, 54]), 40, 40);
    expect(out[0].name).toBe("wine");
  });
  it("is deterministic", () => {
    const img = image(40, 40, [200, 200, 200], [31, 47, 74]);
    expect(dominantColors(img, 40, 40)).toEqual(dominantColors(img, 40, 40));
  });
  it("returns the garment's own second colour when it has one", () => {
    const w = 40, h = 40, data = image(w, h, [230, 230, 230], [31, 47, 74], 0.7);
    for (let y = 14; y < 26; y += 1) for (let x = 14; x < 26; x += 1) data.set([255, 255, 255, 255], (y * w + x) * 4);
    const names = dominantColors(data, w, h).map((c) => c.name);
    expect(names).toContain("navy");
  });
  it("handles a one-colour image and an empty one", () => {
    expect(dominantColors(image(10, 10, [20, 20, 20], [20, 20, 20]), 10, 10)[0].name).toBe("black");
    expect(dominantColors(new Uint8ClampedArray(0), 0, 0)).toEqual([]);
  });
});
