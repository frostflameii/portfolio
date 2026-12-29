import { seeded } from "./seeded-random";
export type City = { id: number; x: number; y: number };
export type Config = { seed: number; hms: number; max: number };
export const defaults: Config = { seed: 2025, hms: 30, max: 5000 };
const eps = 1e-9;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function membership(x: number) {
  x = clamp(x);
  return [
    Math.max(0, 1 - 2 * x),
    1 - Math.abs(2 * x - 1),
    Math.max(0, 2 * x - 1),
  ];
}
// Stagnation blocks, progress rows, diversity columns. Percentages.
export const rules = [
  [
    [72, 45],
    [80, 30],
    [86, 20],
  ],
  [
    [78, 55],
    [88, 40],
    [93, 25],
  ],
  [
    [84, 65],
    [94, 50],
    [98, 35],
  ],
  [
    [68, 60],
    [76, 45],
    [82, 35],
  ],
  [
    [74, 70],
    [84, 55],
    [90, 40],
  ],
  [
    [80, 75],
    [90, 65],
    [95, 50],
  ],
  [
    [65, 75],
    [70, 65],
    [78, 50],
  ],
  [
    [68, 80],
    [78, 70],
    [85, 55],
  ],
  [
    [72, 85],
    [82, 75],
    [90, 65],
  ],
];
export function inferFuzzyParameters(
  progress: number,
  diversity: number,
  stagnation: number,
) {
  const p = membership(progress),
    d = membership(diversity),
    s = membership(stagnation);
  let h = 0,
    r = 0,
    sum = 0;
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const w = s[Math.floor(i / 3)] * p[i % 3] * d[j];
      h += rules[i][j][0] * w;
      r += rules[i][j][1] * w;
      sum += w;
    }
  return {
    hmcr: Math.max(0.65, Math.min(0.98, h / (sum * 100))),
    par: Math.max(0.1, Math.min(0.85, r / (sum * 100))),
  };
}
export function matrix(cities: City[]) {
  const n = cities.length,
    m = new Float64Array(n * n);
  cities.forEach((a, i) =>
    cities.forEach((b, j) => (m[i * n + j] = Math.hypot(a.x - b.x, a.y - b.y))),
  );
  return (a: number, b: number) => m[a * n + b];
}
type Distance = ReturnType<typeof matrix>;
export const lengthOf = (t: number[], d: Distance) =>
  t.reduce((v, a, i) => v + d(a, t[(i + 1) % t.length]), 0);
export const validateTour = (t: number[], n: number) =>
  t.length === n &&
  new Set(t).size === n &&
  t.every((i) => Number.isInteger(i) && i >= 0 && i < n);
const indices = (n: number) => Array.from({ length: n }, (_, i) => i);
export function nearestNeighbor(n: number, d: Distance) {
  const left = new Set(indices(n).slice(1)),
    t = [0];
  while (left.size) {
    let best = -1;
    for (const b of left)
      if (best < 0 || d(t.at(-1)!, b) < d(t.at(-1)!, best)) best = b;
    t.push(best);
    left.delete(best);
  }
  return t;
}
function delta(t: number[], i: number, j: number, d: Distance) {
  const a = t[i],
    b = t[i + 1],
    c = t[j],
    e = t[(j + 1) % t.length];
  return d(a, c) + d(b, e) - d(a, b) - d(c, e);
}
function reverse(t: number[], i: number, j: number) {
  while (i < j) {
    [t[i], t[j]] = [t[j], t[i]];
    i++;
    j--;
  }
}
export function twoOpt(start: number[], d: Distance) {
  const t = start.slice();
  scan: while (true) {
    for (let i = 0; i < t.length - 2; i++)
      for (let j = i + 2; j < t.length; j++) {
        if (i === 0 && j === t.length - 1) continue;
        if (delta(t, i, j, d) < -eps) {
          reverse(t, i + 1, j);
          continue scan;
        }
      }
    return t;
  }
}
export function createSolver(cities: City[], config = defaults) {
  const n = cities.length,
    { hms, max, seed } = config;
  if (
    n < 3 ||
    n > 100 ||
    !cities.every((c) => Number.isFinite(c.x) && Number.isFinite(c.y)) ||
    ![hms, max, seed].every(Number.isInteger) ||
    hms < 5 ||
    hms > 100 ||
    max < 100 ||
    max > 100000 ||
    seed < 0 ||
    seed > 4294967295
  )
    throw new RangeError("Invalid solver input");
  const d = matrix(cities),
    greedy = nearestNeighbor(n, d),
    greedyLength = lengthOf(greedy, d);
  let random = seeded(seed);
  const pick = (size: number) => Math.floor(random() * size);
  function harmony(t: number[]) {
    // All constructors anchor city zero. Canonicalize orientation.
    if (t[1] > t[n - 1]) reverse(t, 1, n - 1);
    const pos = new Uint8Array(n);
    t.forEach((v, i) => (pos[v] = i));
    return { t, pos, key: t.join(","), length: lengthOf(t, d) };
  }
  type Harmony = ReturnType<typeof harmony>;
  const memory: Harmony[] = [],
    freq = new Int16Array(n * n);
  let pairs = 0,
    iteration = 0,
    last = 0;
  function update(t: number[], amount: number) {
    for (let i = 0; i < n; i++) {
      const a = t[i],
        b = t[(i + 1) % n],
        k = Math.min(a, b) * n + Math.max(a, b);
      const old = freq[k];
      freq[k] += amount;
      pairs += amount === 1 ? 2 * old : -2 * (old - 1);
    }
  }
  const sort = () => memory.sort((a, b) => a.length - b.length);
  function parameters() {
    const diversity = clamp(1 - pairs / (n * hms * (hms - 1)));
    const stagnation = clamp(
      (iteration - last) / Math.max(50, Math.ceil(max * 0.05)),
    );
    return {
      diversity,
      stagnation,
      ...inferFuzzyParameters(iteration / max, diversity, stagnation),
    };
  }
  const history: { x: number; y: number }[] = [];
  function reset() {
    random = seeded(seed);
    iteration = last = pairs = 0;
    memory.length = history.length = 0;
    freq.fill(0);
    let retries = 0;
    while (memory.length < hms) {
      const t = indices(n);
      for (let i = n - 1; i > 1; i--) {
        const j = 1 + pick(i);
        [t[i], t[j]] = [t[j], t[i]];
      }
      const item = harmony(t);
      if (retries < hms * 4 && memory.some((m) => m.key === item.key)) {
        retries++;
        continue;
      }
      memory.push(item);
      update(t, 1);
    }
    sort();
    history.push({ x: 0, y: memory[0].length });
  }
  reset();
  function improvise(hmcr: number, par: number) {
    const left = indices(n),
      pos = indices(n),
      t = [0];
    // The active unvisited pool is left[1..remaining].
    for (let remaining = n - 1; remaining > 0; remaining--) {
      let v = 0;
      if (random() < hmcr) {
        const m = memory[pick(hms)],
          k = m.pos[t.at(-1)!];
        const a = m.t[(k + n - 1) % n],
          b = m.t[(k + 1) % n];
        v =
          pos[a] && pos[b]
            ? random() < 0.5
              ? a
              : b
            : pos[a]
              ? a
              : pos[b]
                ? b
                : 0;
      }
      if (!v) v = left[1 + pick(remaining)];
      const tail = left[remaining];
      left[pos[v]] = tail;
      pos[tail] = pos[v];
      pos[v] = 0;
      t.push(v);
    }
    if (random() < par) {
      if (random() < 0.8) {
        let best = -eps,
          lo = 0,
          hi = 0;
        for (let k = 0; n >= 4 && k < Math.min(32, 2 * n); k++) {
          const a = pick(n),
            b = (a + 2 + pick(n - 3)) % n,
            i = Math.min(a, b),
            j = Math.max(a, b);
          const change = delta(t, i, j, d);
          if (change < best) {
            best = change;
            lo = i + 1;
            hi = j;
          }
        }
        reverse(t, lo, hi);
      } else {
        const i = 1 + pick(n - 1),
          j = 1 + ((i + pick(n - 2)) % (n - 1));
        [t[i], t[j]] = [t[j], t[i]];
      }
    }
    return t;
  }
  function step() {
    if (iteration >= max) return false;
    const { hmcr, par } = parameters(),
      t = improvise(hmcr, par),
      worst = memory[hms - 1];
    iteration++;
    if (lengthOf(t, d) < worst.length - eps) {
      const m = harmony(t);
      if (!memory.some((a) => a.key === m.key)) {
        update(worst.t, -1);
        update(t, 1);
        memory[hms - 1] = m;
        sort();
        if (memory[0].length < history.at(-1)!.y - eps) {
          last = iteration;
          history.push({ x: iteration, y: memory[0].length });
        }
      }
    }
    return true;
  }
  function runBatch(count: number, stop = () => false) {
    let done = 0;
    while (done < count && !stop() && step()) done++;
    return done;
  }
  function getSnapshot() {
    return {
      iteration,
      complete: iteration === max,
      best: memory[0].length,
      tour: memory[0].t.slice(),
      history: history.slice(),
      greedy: greedy.slice(),
      greedyLength,
      ...parameters(),
    };
  }
  return {
    step,
    reset,
    runBatch,
    getSnapshot,
    population: () => memory.map((m) => m.t.slice()),
  };
}
export type Snapshot = ReturnType<
  ReturnType<typeof createSolver>["getSnapshot"]
>;
