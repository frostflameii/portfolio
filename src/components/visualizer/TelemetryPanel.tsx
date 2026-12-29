import type { Snapshot } from "../../lib/fhs-tsp";
export function TelemetryPanel({
  s,
  max,
  opt,
}: {
  s?: Snapshot;
  max: number;
  opt?: number;
}) {
  if (!s) return <aside>Add at least three cities to start.</aside>;
  const delta = s.greedyLength ? 100 * (1 - s.best / s.greedyLength) : null;
  return (
    <aside>
      <small>Best distance</small>
      <strong>{s.best.toFixed(2)}</strong>
      <p className="cyan">
        Greedy <b>{s.greedyLength.toFixed(2)}</b>
      </p>
      <p>
        Gain vs greedy <b>{delta === null ? "—" : delta.toFixed(2) + "%"}</b>
      </p>
      {opt !== undefined && (
        <p className="gold">
          Greedy + 2-opt <b>{opt.toFixed(2)}</b>
        </p>
      )}
      <p>
        Iteration{" "}
        <b>
          {s.iteration} / {max}
        </b>
      </p>
      {Object.entries({
        HMCR: s.hmcr,
        PAR: s.par,
        Diversity: s.diversity,
        Stagnation: s.stagnation,
      }).map(([name, v]) => (
        <label key={name}>
          {name} <b>{(v * 100).toFixed(1)}%</b>
          <meter min="0" max="1" value={v} />
        </label>
      ))}
    </aside>
  );
}
