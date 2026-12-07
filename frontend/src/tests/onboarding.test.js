import { describe, expect, it } from "vitest";
import { aestheticGroups, aestheticOptions } from "../data/aesthetics.js";

describe("style choices", () => {
  it("groups every look exactly once", () => {
    const grouped = aestheticGroups.flatMap((g) => g.options.map((o) => o.id));
    expect(grouped.sort()).toEqual(aestheticOptions.map((o) => o.id).sort());
  });
});
