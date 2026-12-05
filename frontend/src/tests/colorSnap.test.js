import { describe, expect, it } from "vitest";
import { snapToPalette } from "../utils/colorSnap.js";
import { resolveColor } from "../engine/garmentFeatures.js";

describe("snapToPalette", () => {
  it("snaps palette colours to themselves", () => {
    expect(snapToPalette("#1f2f4a").name).toBe("navy");
    expect(snapToPalette("#17161d").name).toBe("black");
    expect(snapToPalette("#f7f7f5").name).toBe("white");
  });
  it("snaps nearby shades to the closest named colour", () => {
    expect(snapToPalette("#223555").name).toBe("navy");
    expect(snapToPalette("#d03030").name).toBe("red");
  });
  it("rejects values that are not hex colours", () => {
    expect(snapToPalette("navy")).toBeNull();
    expect(snapToPalette("")).toBeNull();
  });
  it("gives the engine a named neutral instead of a custom hex colour", () => {
    const snapped = snapToPalette("#223555");
    expect(resolveColor(snapped.name).neutral).toBe(true);
    expect(resolveColor("#223555").neutral).toBe(false);
  });
});
