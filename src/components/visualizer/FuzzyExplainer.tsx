import { rules } from "../../lib/fhs-tsp";
export default function FuzzyExplainer() {
  return (
    <details className="explain">
      <summary>How the Fuzzy Controller Works</summary>
      <p>
        Harmony Search keeps a collection of routes. To build the next one, it
        borrows connections from memory or picks an unvisited city at random.
        HMCR controls how often it tries memory. PAR controls how often it tries
        a reversal or swap.
      </p>
      <p>
        As the search progresses, it relies more on remembered connections. If
        routes share too many edges or progress stalls, the controller lowers
        HMCR and raises PAR to try new possibilities. A new route must beat the
        worst stored route to enter memory.
      </p>
      <details>
        <summary>Inspect the 27 Sugeno rules</summary>
        <p>
          Progress is the fraction of iterations completed. Diversity is the
          average fraction of edges that differ between two routes. Stagnation
          reaches 1 after the larger of 50 iterations or 5% of the budget
          without improvement.
        </p>
        <p>
          Each input has triangular weights centered at 0, 0.5 and 1. Multiply
          the three input weights for each rule, then take the weighted mean of
          its outputs. Cells show HMCR / PAR in percent.
        </p>
        {["Fresh", "Moderate stagnation", "Stalled"].map((title, k) => (
          <table key={title}>
            <caption>{title}</caption>
            <thead>
              <tr>
                <th>Progress</th>
                <th>Low diversity</th>
                <th>Medium</th>
                <th>High</th>
              </tr>
            </thead>
            <tbody>
              {["Early", "Middle", "Late"].map((p, i) => (
                <tr key={p}>
                  <th>{p}</th>
                  {rules[k * 3 + i].map((r, j) => (
                    <td key={j}>{r.join(" / ")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </details>
    </details>
  );
}
