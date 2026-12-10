# Moadal DZ — Algerian school average calculator core

This repository currently contains a TypeScript calculation/state library and reusable Arabic RTL results-summary/report modules. It does **not yet include a complete browser app shell, curriculum dataset, or production bundler**, so `npm run build` emits library JavaScript and declarations rather than a deployable website bundle.

## Stack and architecture

- TypeScript strict mode for calculation, state, and persistence contracts.
- Vitest for engine, report, and state tests.
- Pure functions in `src/engine` for subject/weighted/trimester/annual averages and labels.
- `src/state` contains a reducer and versioned, defensive LocalStorage adapter. Persistence is browser-only and debounced by the React hook.
- `src/components` includes a reusable RTL summary renderer and print styles; curriculum coefficients and weights must be supplied from verified, up-to-date ministry data.

## Local development and checks

Use Node.js 20+ and npm:

```sh
npm install
npm run typecheck
npm test
npm run build
```

To preview the library, consume its generated `dist/` output from a frontend shell. A website deployment requires adding/connecting that shell (for example Vite) and verified curriculum configuration; this repository currently has no `dev` or `preview` script. Deploying only `dist/` as a static website is not sufficient to produce the calculator UI.

## Known limitations

- No complete grade-entry UI/application entry point or ministry-verified curriculum configurations are present yet.
- Appreciation thresholds and pass mark are generic defaults and should be confirmed for each school tier.
- Annual average uses the arithmetic mean of the trimester averages supplied; it cannot encode any alternative official weighting unless the caller implements/provides it.
- LocalStorage is per browser/device and can be cleared by the user; it is not cloud sync or a backup.
