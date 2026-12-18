import { describe, expect, it } from "vitest";
import { measureCm, tuckHelpsProportions } from "../engine/body.js";
import { craftDetail } from "../engine/craft.js";
import { bestMoves } from "../engine/moves.js";

const shirt = (size) => ({ id: "s", name: "Blue button-up shirt", category: "top", type: "button_up_shirt", color: "blue", size });
const chinos = { id: "c", name: "Khaki chinos", category: "bottom", type: "chino", color: "khaki", size: "L" };
const me = { usualSize: "L", measurements: [{ name: "neckCircumference", value: 13.84, unit: "in" }] };

describe("body helpers", () => {
  it("converts units and ignores empty values", () => {
    expect(measureCm(me, "neckCircumference")).toBeCloseTo(35.15, 1);
    expect(measureCm({ measurements: [{ name: "inseam", value: "", unit: "cm" }] }, "inseam")).toBeNull();
    expect(measureCm({}, "inseam")).toBeNull();
  });
  it("reads proportion tags", () => {
    expect(tuckHelpsProportions({ proportions: ["Shorter legs"] })).toBe(true);
    expect(tuckHelpsProportions({ proportions: ["Broad shoulders"] })).toBe(false);
  });
});

describe("collar rule", () => {
  it("flags a button-up whose collar is far bigger than the neck", () => {
    const c = craftDetail([shirt("XXL"), chinos], me).checks.find((x) => x.id === "collar");
    expect(c).toBeTruthy();
    expect(c.score).toBeLessThan(0.8);
    expect(c.text).toMatch(/gapes/);
  });
  it("is worse for a bigger collar and silent without a neck measurement", () => {
    const xl = craftDetail([shirt("XL"), chinos], me).checks.find((x) => x.id === "collar").score;
    const xxl = craftDetail([shirt("XXL"), chinos], me).checks.find((x) => x.id === "collar").score;
    expect(xxl).toBeLessThan(xl);
    expect(craftDetail([shirt("XXL"), chinos], { usualSize: "L" }).checks.find((x) => x.id === "collar")).toBeUndefined();
  });
  it("ignores polos and tees", () => {
    const polo = { ...shirt("XXL"), name: "Navy polo shirt", type: "polo_shirt" };
    expect(craftDetail([polo, chinos], me).checks.find((x) => x.id === "collar")).toBeUndefined();
  });
});

describe("tuck bonus", () => {
  it("never makes an untuckable shirt tuckable", () => {
    const hoodie = { id: "h", name: "Grey hoodie", category: "top", type: "hoodie", color: "grey", size: "XL" };
    const r = bestMoves([hoodie, chinos], { usualSize: "L", proportions: ["Shorter legs"] });
    expect(r.moves).not.toContain("tuck");
  });
});
