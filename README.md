# Abhishek Vishwakarma | Portfolio

Static Next.js App Router site built with strict TypeScript, Tailwind, local Fontsource fonts, Lucide, Canvas and SVG. No backend or environment variables required.

## Local development

Use Node 24 and npm. From the repository root run `npm ci` and `npm run dev`. Open http://localhost:3000.

- `npm test` runs the reproducible Vitest suite. Use `npm test -- --reporter=verbose` to see benchmark gains.
- `npm run lint` checks source with zero warnings allowed.
- `npm run typecheck` checks TypeScript.
- `npm run build` generates the static site in `out/`. Preview through an HTTP server, for example `npx serve out`.

## Publishing

Edit [profile.ts](src/data/profile.ts) before deploying. Replace square-bracket tokens with verified absolute HTTPS links. Do not commit private files. Unfilled links stay hidden. Site sets the canonical URL. Mirror approved changes into [the profile kit](docs/PROFILE_SYNC.md).

For Vercel import the repository using Next.js and the build script above. For Cloudflare Pages use a static build with command `npm run build` and output directory `out`. Set Node 24 in the build environment. Serve the contents of out at the domain root.

## Playground

The hero landscape is illustrative. The research section runs a real [discrete solver](docs/ALGORITHM.md) in the browser. Step advances one candidate. Reset preserves the current points and seed. Applying a seed resets the solver on the same geometry. Select a different preset and return to regenerate seeded coordinates. Changing speed leaves the random stream untouched. The coordinate editor supports keyboard-only editing. Focus the chart and use arrow keys to inspect iterations.

No benchmark here establishes that the fuzzy policy outperforms fixed parameters. Compare policies across held-out instances with matched budgets before making such a claim.
