import { useEffect, useRef, useState, type PointerEvent } from "react";
import { point, hit } from "../../lib/canvas-geometry";
import type { City, Snapshot } from "../../lib/fhs-tsp";
export function TourCanvas({
  cities,
  s,
  mode,
  overlay,
  edit,
  pause,
}: {
  cities: City[];
  s?: Snapshot;
  mode: string;
  overlay: boolean;
  edit: (c: City[]) => void;
  pause: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [drag, setDrag] = useState<City | null>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    function draw() {
      const scale = (canvas.clientWidth * window.devicePixelRatio) / 1000;
      canvas.width = Math.round(scale * 1000);
      canvas.height = Math.round(scale * 600);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const pts = cities.map((c) => (c.id === drag?.id ? drag : c));
      function path(t: number[], color: string, dashed = false) {
        ctx.beginPath();
        ctx.setLineDash(dashed ? [9, 8] : []);
        t.forEach((i) => ctx.lineTo(pts[i].x, pts[i].y));
        ctx.closePath();
        ctx.lineWidth = 3;
        ctx.strokeStyle = color;
        ctx.stroke();
      }
      if (s && overlay) path(s.greedy, "#67d8ed", true);
      if (s) path(s.tour, "#54e3ae");
      ctx.setLineDash([]);
      pts.forEach(({ x, y }, i) => {
        ctx.beginPath();
        ctx.arc(x, y, canvas.clientWidth < 520 ? 10 : 7, 0, Math.PI * 2);
        ctx.fillStyle = i ? "#effffa" : "#f4c56a";
        ctx.strokeStyle = "#0b1417";
        ctx.lineWidth = 3;
        ctx.fill();
        ctx.stroke();
      });
    }
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [cities, drag, s, overlay]);
  function locate(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect(),
      p = point(rect, e.clientX, e.clientY);
    return { p, id: hit(cities, p, rect.width) };
  }
  return (
    <canvas
      aria-label="Tour editor. Use Edit cities below for keyboard access."
      ref={ref}
      width={1000}
      height={600}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!e.isPrimary) return;
        const { id, p } = locate(e);
        if (mode === "Remove" || e.button === 2) {
          if (id !== -1) edit(cities.filter((c) => c.id !== id));
          return;
        }
        if (id !== -1) {
          pause();
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag(cities.find((c) => c.id === id)!);
        } else if (mode === "Add" && cities.length < 100)
          edit([
            ...cities,
            { id: Math.max(-1, ...cities.map((c) => c.id)) + 1, ...p },
          ]);
      }}
      onPointerMove={(e) => {
        if (drag && e.isPrimary) setDrag({ ...drag, ...locate(e).p });
      }}
      onPointerUp={(e) => {
        if (drag && e.isPrimary) {
          edit(cities.map((c) => (c.id === drag.id ? drag : c)));
          setDrag(null);
        }
      }}
      onPointerCancel={() => setDrag(null)}
    >
      Use the coordinate editor below.
    </canvas>
  );
}
