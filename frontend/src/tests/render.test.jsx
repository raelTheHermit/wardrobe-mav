import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import Onboarding from "../components/Onboarding.jsx";
import Today from "../pages/Today.jsx";
import { pickOutfits } from "../engine/picker.js";

describe("screens render", () => {
  it("onboarding renders its first step", () => {
    const html = renderToString(<Onboarding name="Rael" initialPreferences={{}} initialProfile={{}} onFinish={() => {}} onSkip={() => {}} />);
    expect(html).toContain("Old money");
    expect(html).toContain("Alté");
  });
  it("today renders an empty state and a pick", () => {
    const empty = renderToString(<Today picks={pickOutfits({ garments: [] })} occasion="everyday" />);
    expect(empty).toContain("Nothing works");
    const g = (id, category, type, color) => ({ id, name: `${color} ${type}`, category, type, color, size: "M" });
    const picks = pickOutfits({ garments: [g("t", "top", "t-shirt", "white"), g("b", "bottom", "chinos", "beige"), g("s", "shoe", "sneakers", "white")], profile: { usualSize: "M" } });
    const html = renderToString(<Today picks={picks} occasion="everyday" />);
    expect(html).toContain("Best pick");
  });
});
