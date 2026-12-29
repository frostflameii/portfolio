"use client";
import { useMemo, useState } from "react";
import { Play, Pause, StepForward, RotateCcw } from "lucide-react";
import {
  defaults,
  type City,
  type Config,
  lengthOf,
  twoOpt,
  matrix,
  nearestNeighbor,
} from "../lib/fhs-tsp";
import { citiesFor, presets, type Preset } from "../lib/tsp-presets";
import { useFhsSolver } from "../hooks/useFhsSolver";
import { TourCanvas } from "./visualizer/TourCanvas";
import { TelemetryPanel } from "./visualizer/TelemetryPanel";
import { ConvergenceChart } from "./visualizer/ConvergenceChart";

export default function FhsVisualizer() {
  const [cities, setCities] = useState(() => citiesFor("Random"));
  const [config, configure] = useState(defaults);
  const [revision, restart] = useState(0);
  const [mode, select] = useState("Add");
  const [baseline, toggle] = useState(false);
  const [overlay, show] = useState(false);
  const [preset, setPreset] = useState<string>("Random");
  function edit(c: City[]) {
    setCities(c);
    setPreset("Custom");
  }
  return (
    <div className="lab">
      <div className="bar">
        <select
          aria-label="City preset"
          value={preset}
          onChange={(e) => {
            const name = e.target.value as Preset;
            setPreset(name);
            setCities(citiesFor(name, config.seed));
          }}
        >
          {preset === "Custom" && <option disabled>Custom</option>}
          {presets.map((p) => (
            <option key={p} value={p}>
              {p} · {citiesFor(p).length}
            </option>
          ))}
        </select>
        {["Add", "Move", "Remove"].map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => select(m)}>
            {m}
          </button>
        ))}
        <small className="ml-auto">{cities.length} / 100 cities</small>
      </div>
      <Run
        key={JSON.stringify([cities, config, revision])}
        {...{ cities, config, mode, overlay, baseline, edit }}
      />
      <div className="bar">
        <label>
          <input
            type="checkbox"
            checked={overlay}
            onChange={(e) => show(e.target.checked)}
          />{" "}
          Greedy overlay
        </label>
        <label>
          <input
            type="checkbox"
            checked={baseline}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Compare 2-opt
        </label>
      </div>
      <details>
        <summary>Parameters & seed</summary>
        <form
          className="bar"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            restart((v) => v + 1);
            configure({
              hms: Number(f.get("hms")),
              max: Number(f.get("max")),
              seed: Number(f.get("seed")),
            });
          }}
        >
          {(
            [
              ["hms", "HMS", 5, 100],
              ["max", "Max iterations", 100, 100000],
              ["seed", "Seed", 0, 4294967295],
            ] as const
          ).map(([k, label, min, max]) => (
            <label key={k}>
              {label}{" "}
              <input
                required
                type="number"
                name={k}
                min={min}
                max={max}
                defaultValue={config[k]}
              />
            </label>
          ))}
          <button>Apply & reset</button>
        </form>
      </details>
      <details>
        <summary>Edit cities by keyboard</summary>
        <p>
          Coordinates range from 0 to 1000 horizontally and 0 to 600 vertically.
          Editing restarts the run.
        </p>
        <div className="max-h-72 overflow-auto">
          {cities.map((c, i) => (
            <form
              key={c.id + "-" + c.x + "-" + c.y}
              className="bar"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                edit(
                  cities.map((a) =>
                    a === c
                      ? { ...c, x: Number(f.get("x")), y: Number(f.get("y")) }
                      : a,
                  ),
                );
              }}
            >
              <span>City {i + 1}</span>
              {(["x", "y"] as const).map((k) => (
                <label key={k}>
                  {k}{" "}
                  <input
                    type="number"
                    name={k}
                    min="0"
                    max={k === "x" ? 1000 : 600}
                    step="any"
                    required
                    defaultValue={c[k]}
                  />
                </label>
              ))}
              <button>Save</button>
              <button
                type="button"
                onClick={() => edit(cities.filter((a) => a !== c))}
              >
                Delete
              </button>
            </form>
          ))}
        </div>
        <button
          disabled={cities.length === 100}
          onClick={() =>
            edit([
              ...cities,
              {
                id: Math.max(-1, ...cities.map((c) => c.id)) + 1,
                x: 500,
                y: 300,
              },
            ])
          }
        >
          Add city
        </button>
      </details>
    </div>
  );
}
function Run({
  cities,
  config,
  mode,
  overlay,
  baseline,
  edit,
}: {
  cities: City[];
  config: Config;
  mode: string;
  overlay: boolean;
  baseline: boolean;
  edit: (c: City[]) => void;
}) {
  const {
    snapshot: s,
    running,
    play,
    step,
    pause,
    reset,
    speed,
    setSpeed,
  } = useFhsSolver(cities, config);
  const opt = useMemo(() => {
    if (!baseline || cities.length < 3) return;
    const d = matrix(cities);
    // Compute once per geometry, independent of playback.
    return lengthOf(twoOpt(nearestNeighbor(cities.length, d), d), d);
  }, [baseline, cities]);
  return (
    <>
      <div className="workspace">
        <TourCanvas {...{ cities, s, mode, overlay, edit, pause }} />
        <TelemetryPanel s={s} max={config.max} opt={opt} />
      </div>
      <div className="bar">
        <button
          className="primary"
          disabled={!s || s.complete}
          onClick={() => (running ? pause() : play(true))}
        >
          {running ? <Pause /> : <Play />}
          {running ? "Pause" : "Play"}
        </button>
        <button disabled={!s || running || s.complete} onClick={step}>
          <StepForward />
          Step
        </button>
        <button onClick={reset}>
          <RotateCcw />
          Reset
        </button>
        <label>
          Speed{" "}
          <input
            type="range"
            min="10"
            max="2500"
            step="10"
            value={speed}
            onChange={(e) => setSpeed(+e.target.value)}
          />{" "}
          {speed}/s
        </label>
        <small role="status">
          {s?.complete
            ? "Complete"
            : running
              ? "Running"
              : s?.iteration
                ? "Paused"
                : "Ready"}
        </small>
      </div>
      {s && <ConvergenceChart s={s} opt={opt} />}
    </>
  );
}
