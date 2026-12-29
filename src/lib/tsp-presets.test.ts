import { expect, it } from "vitest";
import { citiesFor, presets } from "./tsp-presets";
it.each(presets)("reproducible %s", (p) => {
  const c = citiesFor(p);
  expect(c).toEqual(citiesFor(p));
  expect(c.length).toBe(p === "Circle" ? 20 : p === "Clustered" ? 30 : 25);
  expect(
    c.every((a) => a.x >= 0 && a.x <= 1000 && a.y >= 0 && a.y <= 600),
  ).toBe(true);
});
