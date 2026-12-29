# Discrete fuzzy Harmony Search

This implementation is inspired by Abhishek Vishwakarma’s co-authored OTCON 2025 research. Its rule values and operators are proposed for this demonstration. They have not been verified against the paper.

## Objective and baselines

For n points on a logical 1000 × 600 plane, cache d(i,j) = hypot(xᵢ − xⱼ, yᵢ − yⱼ) in an n² Float64 matrix. Minimize the sum of distances between successive permutation entries, including the last-to-first edge. Units are logical coordinates. Resizing has no effect.

Greedy starts at index zero and breaks distance ties by ascending index. Its optional first-improvement 2-opt reverses the inner segment when d(a,c) + d(b,d) − d(a,b) − d(c,d) < −10⁻⁹. Repeat until no move improves the route. Neither baseline enters the population. Gain over greedy is 100 × (1 − best / greedy), undefined for zero baseline.

## Controller

At t completed iterations of T with M harmonies, use

- p = t / T
- D = 1 − Σ fₑ(fₑ − 1) / [nM(M − 1)], where fₑ counts the harmonies containing undirected edge e
- s = min(1, (t − lastImprovement) / max(50, ceil(0.05T)))

D averages the fraction of edges that differ across pairs. Inserting an edge with old count f adds 2f to the numerator. Removing it subtracts 2(f − 1).

For each normalized x use low = max(0,1 − 2x), middle = 1 − |2x − 1| and high = max(0,2x − 1). Multiply the progress, diversity and stagnation memberships for each rule. Divide the sum of weighted consequents by the sum of weights. Clamp HMCR to [0.65,0.98] and PAR to [0.10,0.85]. The dashboard reports the current state used for the next candidate.

Each cell below is HMCR / PAR in percent. The [source](../src/lib/fhs-tsp.ts) supplies the same table to the interface.

| Stagnation | Progress | Low D | Medium D | High D |
|---|---|---|---|---|
| Fresh | Early | 72/45 | 80/30 | 86/20 |
| Fresh | Middle | 78/55 | 88/40 | 93/25 |
| Fresh | Late | 84/65 | 94/50 | 98/35 |
| Moderate | Early | 68/60 | 76/45 | 82/35 |
| Moderate | Middle | 74/70 | 84/55 | 90/40 |
| Moderate | Late | 80/75 | 90/65 | 95/50 |
| Stalled | Early | 65/75 | 70/65 | 78/50 |
| Stalled | Middle | 68/80 | 78/70 | 85/55 |
| Stalled | Late | 72/85 | 82/75 | 90/65 |

At (0.5, 0.25, 0.5) the two active rules have equal weight and yield (0.79, 0.625).

## Search

1. Seed Mulberry32 and Fisher–Yates shuffle all positions except zero. Normalize direction by placing the smaller neighbor of zero first. Retry duplicates up to 4M times in total, then permit repeats to accommodate tiny instances.
2. Start at zero. With probability HMCR choose a uniform memory member and a uniform unvisited neighbor of the current point in its cycle. Otherwise, or when neither is available, draw uniformly from the remaining pool. Remove each selection immediately.
3. With probability PAR try a pitch adjustment. In 80% of these attempts sample min(32,2n) nonadjacent edge pairs with replacement and retain the best improving reversal if one exists. Skip reversal for n = 3. In the other 20% swap two distinct nonzero positions.
4. Accept a distinct canonical cycle only when it beats the worst by more than 10⁻⁹. Update the frequency cache and sorted memory. Record improvements as a step function. No global optimum is guaranteed.
5. Stop after T candidates. The browser schedules batches with a 5 ms soft limit and throttles telemetry. Frame rate and throughput depend on hardware.

## Reproduction

Fixed geometry seed 2025, M = 30, T = 5000. Observed percentage reduction from the shortest **initial random** tour for each solver seed, rounded to two decimals.

| Instance | 2025 | 42 | 7 |
|---|---:|---:|---:|
| Random 25 | 48.32 | 46.72 | 49.11 |
| Clustered 30 | 47.66 | 48.46 | 52.22 |
| Circle 20 | 63.87 | 62.18 | 55.33 |
| Grid 25 | 38.70 | 41.06 | 40.94 |

The circle has optimal perimeter 40 × 255 × sin(π/20). The test checks this lower bound. These observations measure improvement within runs, not superiority over greedy or any published result.
