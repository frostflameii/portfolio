import { expect, it } from "vitest";
import { citiesFor, presets } from "./tsp-presets";
import {
  createSolver,
  defaults,
  matrix,
  nearestNeighbor,
  twoOpt,
  lengthOf,
  membership,
  rules,
  inferFuzzyParameters as infer,
  validateTour,
} from "./fhs-tsp";
const cities = citiesFor("Random");
it("checks all rule centers, interpolation and response", () => {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const { hmcr, par } = infer((i % 3) / 2, j / 2, Math.floor(i / 3) / 2);
      expect([hmcr, par]).toEqual(rules[i][j].map((v) => v / 100));
    }
  expect(infer(0.5, 0.25, 0.5)).toEqual({ hmcr: 0.79, par: 0.625 });
  for (let i = 0; i <= 100; i++) {
    const x = i / 100;
    expect(membership(x).reduce((a, b) => a + b)).toBeCloseTo(1);
    const { hmcr, par } = infer(x, 1 - x, x);
    expect(hmcr >= 0.65 && hmcr <= 0.98 && par >= 0.1 && par <= 0.85).toBe(
      true,
    );
  }
  expect(infer(1, 0.5, 0).hmcr).toBeGreaterThan(infer(0, 0.5, 0).hmcr);
  expect(infer(1, 0, 1).par).toBeGreaterThan(infer(1, 1, 1).par);
  expect(infer(1, 0, 1).hmcr).toBeLessThan(infer(1, 0, 0).hmcr);
});
it("maintains permutations and matches independent pairwise edge diversity", () => {
  const a = createSolver(cities),
    b = createSolver(cities);
  const initial = a.getSnapshot();
  for (let i = 0; i < 500; i++) {
    a.step();
    const pop = a.population();
    expect(pop.every((t) => validateTour(t, cities.length))).toBe(true);
    if (i % 50) continue;
    const edges = pop.map(
      (t) =>
        new Set(t.map((v, j) => [v, t[(j + 1) % t.length]].sort().join("-"))),
    );
    let shared = 0;
    edges.forEach((e, k) =>
      edges.slice(k + 1).forEach((f) =>
        e.forEach((x) => {
          if (f.has(x)) shared++;
        }),
      ),
    );
    expect(a.getSnapshot().diversity).toBeCloseTo(
      1 - (2 * shared) / (25 * 30 * 29),
      12,
    );
  }
  b.runBatch(500);
  expect(b.getSnapshot()).toEqual(a.getSnapshot());
  a.reset();
  expect(a.getSnapshot()).toEqual(initial);
});
it.each(presets)("improves %s across seeds", (name) => {
  const c = citiesFor(name),
    d = matrix(c),
    g = nearestNeighbor(c.length, d);
  expect(lengthOf(twoOpt(g, d), d)).toBeLessThanOrEqual(lengthOf(g, d) + 1e-9);
  const gains = [2025, 42, 7].map((seed) => {
    const solver = createSolver(c, { ...defaults, seed });
    solver.runBatch(5000);
    const { best, history, tour } = solver.getSnapshot();
    expect(solver.step()).toBe(false);
    expect(lengthOf(tour, d)).toBeCloseTo(best);
    expect(history.every((p, i) => !i || p.y < history[i - 1].y)).toBe(true);
    if (name === "Circle")
      expect(best).toBeGreaterThanOrEqual(
        40 * 255 * Math.sin(Math.PI / 20) - 1e-8,
      );
    return 100 * (1 - best / history[0].y);
  });
  console.log(
    name,
    gains.map((g) => g.toFixed(2)),
  );
  expect(Math.min(...gains)).toBeGreaterThan(0);
});
it("handles degenerate inputs, limits and closed distances", () => {
  const c = [
    { id: 0, x: 0, y: 0 },
    { id: 1, x: 3, y: 0 },
    { id: 2, x: 0, y: 4 },
  ];
  const d = matrix(c);
  expect(d(1, 2)).toBe(d(2, 1));
  expect(lengthOf([0, 1, 2], d)).toBe(12);
  expect(createSolver(c).getSnapshot().diversity).toBe(0);
  expect(
    createSolver(c.map((a) => ({ ...a, x: 1, y: 1 }))).getSnapshot().best,
  ).toBe(0);
  expect(() => createSolver([])).toThrow();
  expect(() => createSolver(c, { ...defaults, hms: 1 })).toThrow();
  const large = createSolver(
    Array.from({ length: 100 }, (_, id) => ({ id, x: id, y: 0 })),
    { ...defaults, hms: 100 },
  );
  large.runBatch(100);
  expect(validateTour(large.getSnapshot().tour, 100)).toBe(true);
});
