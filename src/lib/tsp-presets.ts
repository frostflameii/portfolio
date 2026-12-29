import { seeded } from "./seeded-random";
export const presets = ["Random", "Clustered", "Circle", "Grid"] as const;
export type Preset = (typeof presets)[number];
export function citiesFor(name: Preset, seed = 2025) {
  const random = seeded(seed);
  return Array.from(
    { length: name === "Clustered" ? 30 : name === "Circle" ? 20 : 25 },
    (_, id) => {
      const a = (id * Math.PI) / 10,
        k = id % 3;
      switch (name) {
        case "Circle":
          return { id, x: 500 + 255 * Math.cos(a), y: 300 + 255 * Math.sin(a) };
        case "Grid":
          return {
            id,
            x: 240 + 130 * (id % 5),
            y: 40 + 130 * Math.floor(id / 5),
          };
        case "Clustered":
          return {
            id,
            x: 200 + k * 300 + 240 * (random() - 0.5),
            y: (k === 1 ? 160 : 420) + 240 * (random() - 0.5),
          };
        default:
          return { id, x: 45 + 910 * random(), y: 45 + 510 * random() };
      }
    },
  );
}
