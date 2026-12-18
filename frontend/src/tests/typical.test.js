import { describe, expect, it } from "vitest";
import { heightCm, wearer } from "../engine/body.js";
import { craftDetail } from "../engine/craft.js";

const trousers = { id: "t", name: "Chinos", category: "bottom", type: "chino", color: "khaki", size: "32" };
const shirt = (size, name = "Oxford button-up shirt") => ({ id: "s", name, category: "top", type: "button_up_shirt", color: "blue", size });
const check = (outfit, profile, id) => craftDetail(outfit, profile).checks.find((c) => c.id === id);

describe("typical body and garment numbers", () => {
  it("derives a wearer from height alone, and measurements override it", () => {
    expect(wearer({ height: 183, heightUnit: "cm" }).inseamCm).toBeCloseTo(81.4, 0);
    expect(wearer({ height: 183, measurements: [{ name: "inseam", value: 30, unit: "in" }] }).inseamCm).toBeCloseTo(76.2, 1);
    expect(wearer({ height: 183 }).inseamSource).toBe("typical");
    expect(heightCm({ height: 6, heightUnit: "ft" })).toBeCloseTo(182.9, 0);
    expect(heightCm({ height: 18 })).toBeNull(); // typo
  });

  it("flags regular trousers as too short on a very tall person and too long on a short one", () => {
    expect(check([shirt("L"), trousers], { height: 195 }, "trouser-length")?.text).toMatch(/above your ankle/);
    expect(check([shirt("L"), trousers], { height: 160 }, "trouser-length")?.text).toMatch(/too long/);
    expect(check([shirt("L"), trousers], { height: 183 }, "trouser-length")).toBeUndefined();
  });

  it("uses the garment's own measurement over the typical one", () => {
    const tall = { ...trousers, measurements: { inseamCm: 91 } };
    expect(check([shirt("L"), tall], { height: 195 }, "trouser-length")).toBeUndefined();
  });

  it("stays silent when it has nothing to go on", () => {
    expect(check([shirt("XL"), trousers], {}, "trouser-length")).toBeUndefined();
    expect(check([shirt("XL"), trousers], {}, "sleeve")).toBeUndefined();
  });

  it("flags long sleeves on a short person, but never on short-sleeved shirts", () => {
    expect(check([shirt("XL"), trousers], { height: 165 }, "sleeve")?.text).toMatch(/past your wrist/);
    expect(check([shirt("XL", "Short-sleeve button-up shirt"), trousers], { height: 165 }, "sleeve")).toBeUndefined();
  });

  it("assumes your usual size's neck when you gave none, so a usual-size shirt is fine", () => {
    expect(check([shirt("L"), trousers], { usualSize: "L" }, "collar")).toBeUndefined();
    expect(check([shirt("XXL"), trousers], { usualSize: "M" }, "collar")).toBeTruthy();
  });
});

describe("garment measurements entered on the form", () => {
  it("a measured sleeve overrides the size label's typical one", () => {
    const person = { height: 170 }; // typical back-of-neck-to-wrist 85 cm
    const flagged = check([shirt("XXL"), trousers], person, "sleeve"); // typical XXL sleeve is 96 cm
    expect(flagged?.text).toMatch(/past your wrist/);
    const measured = check([{ ...shirt("XXL"), measurements: { sleeveCm: 62 } }, trousers], person, "sleeve"); // 62 + 23 = 85
    expect(measured).toBeUndefined();
  });
});
