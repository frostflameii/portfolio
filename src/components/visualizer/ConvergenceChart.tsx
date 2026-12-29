import type { Snapshot } from "../../lib/fhs-tsp";
import { useState } from "react";
export function ConvergenceChart({ s, opt }: { s: Snapshot; opt?: number }) {
  const [cursor, inspect] = useState<number | null>(null);
  const index = Math.min(cursor ?? s.iteration, s.iteration);
  const value = s.history.findLast((p) => p.x <= index)!.y;
  const top = Math.max(s.history[0].y, s.greedyLength, opt ?? 0),
    bottom = Math.min(s.best, s.greedyLength, opt ?? Infinity);
  const y = (v: number) => 8 + (104 * (top - v)) / (top - bottom || 1);
  const x = (v: number) => (800 * v) / (s.iteration || 1);
  const trace =
    s.history
      .map((p, i) => (i ? "H" + x(p.x) + "V" + y(p.y) : "M0 " + y(p.y)))
      .join("") + "H800";
  return (
    <figure className="chart">
      <figcaption>
        Convergence · best distance{" "}
        <span>
          {cursor === null
            ? s.history[0].y.toFixed(1) + " → " + s.best.toFixed(1)
            : "Iteration " + index + " · " + value.toFixed(2)}
        </span>
      </figcaption>
      <input
        type="range"
        aria-label="Inspect best distance by iteration"
        aria-valuetext={"Iteration " + index + ", distance " + value.toFixed(2)}
        min={0}
        max={s.iteration}
        value={index}
        onChange={(e) => inspect(+e.target.value)}
        onFocus={() => inspect(index)}
        onBlur={() => inspect(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          inspect(
            Math.max(
              0,
              Math.round(
                ((e.clientX - r.left - 18) * s.iteration) / (r.width - 36),
              ),
            ),
          );
        }}
        onPointerLeave={() => inspect(null)}
      />
      <svg
        viewBox="0 0 800 120"
        preserveAspectRatio="none"
        role="img"
        aria-label={
          "Best distance at iteration " +
          s.iteration +
          " is " +
          s.best.toFixed(2)
        }
      >
        <path
          d={"M0 " + y(s.greedyLength) + "H800"}
          stroke="#67d8ed"
          strokeDasharray="6 5"
        />
        {opt !== undefined && (
          <path
            d={"M0 " + y(opt) + "H800"}
            stroke="#f4c56a"
            strokeDasharray="2 4"
          />
        )}
        <path d={trace} stroke="#54e3ae" strokeWidth="2" fill="none" />
        {cursor !== null && (
          <path d={"M" + x(index) + " 0v120"} stroke="white" />
        )}
      </svg>
      <div className="flex justify-between">
        <span>0</span>
        <span>Iteration {s.iteration}</span>
      </div>
    </figure>
  );
}
