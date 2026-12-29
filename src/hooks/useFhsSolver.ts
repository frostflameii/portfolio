import { useEffect, useState } from "react";
import { createSolver, type City, type Config } from "../lib/fhs-tsp";
// The parent remounts the run when the problem or configuration changes.
export function useFhsSolver(cities: City[], config: Config) {
  const [engine] = useState(() =>
    cities.length >= 3 ? createSolver(cities, config) : null,
  );
  const [snapshot, publish] = useState(() => engine?.getSnapshot());
  const [running, play] = useState(false);
  const [speed, setSpeed] = useState(500);
  useEffect(() => {
    if (!running || !engine) return;
    let frame = 0,
      last = performance.now(),
      credit = 0,
      posted = 0;
    function tick(now: number) {
      if (!engine) return;
      credit += (Math.max(0, Math.min(50, now - last)) * speed) / 1000;
      last = now;
      const start = performance.now();
      const count = Math.floor(credit);
      const done = engine.runBatch(count, () => performance.now() - start > 5);
      credit = Math.min(credit - done, speed / 10);
      if (now - posted >= 70 || done < count) {
        const state = engine.getSnapshot();
        publish(state);
        posted = now;
        if (state.complete) {
          play(false);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [engine, running, speed]);
  function pause() {
    play(false);
    publish(engine?.getSnapshot());
  }
  function step() {
    engine?.step();
    pause();
  }
  function reset() {
    engine?.reset();
    pause();
  }
  return { snapshot, running, speed, setSpeed, play, pause, step, reset };
}
