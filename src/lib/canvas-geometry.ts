import type { City } from "./fhs-tsp";
export function point(rect: DOMRect, x: number, y: number) {
  return {
    x: Math.max(18, Math.min(982, ((x - rect.left) * 1000) / rect.width)),
    y: Math.max(18, Math.min(582, ((y - rect.top) * 600) / rect.height)),
  };
}
export function hit(cities: City[], p: Omit<City, "id">, width: number) {
  let best = Math.max(15, 12000 / width),
    id = -1;
  cities.forEach((c) => {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < best) {
      id = c.id;
      best = d;
    }
  });
  return id;
}
