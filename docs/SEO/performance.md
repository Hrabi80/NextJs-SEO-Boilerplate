# Production performance testing

Use the on-demand Lighthouse runner to collect comparable laboratory measurements for representative public routes. It is independent of lint, build hooks, development startup, and CI.

## Requirements

- Lighthouse CLI is a development dependency and is invoked from `node_modules`; the runner does not install packages.
- Chrome or Chromium must be installed and launchable in the current environment. An explicit `CHROME_PATH` is honored; otherwise the runner uses the project's installed Playwright Chromium when available, then lets Lighthouse discover a browser.
- If no compatible browser is installed, install Chromium with the project's existing Playwright browser tooling (`npx playwright install chromium`). Set `CHROME_PATH` to a specific executable to override automatic selection.
- Do not disable the browser sandbox to work around an execution restriction. Run the command on a machine where Chrome/Chromium can start normally.

## Run measurements

```bash
# Representative routes: mobile, three runs per route
npm run test:performance

# One route, one run for targeted diagnosis
npm run test:performance -- --route /ar --runs 1

# Select routes and use the desktop profile
npm run test:performance -- --routes /,/portfolio,/portfolio/tunisiacars,/fr,/ar --profile desktop --runs 3

# Reuse an already running production server; do not use next dev
npm run test:performance -- --base-url http://localhost:3000 --route /portfolio --runs 3

# Choose a port for a runner-managed local production server
npm run test:performance -- --port 3001

# Print and validate route/profile selection without starting a server or browser
npm run test:performance -- --plan --route /fr --profile mobile --runs 1
```

The default sample represents the English homepage (`/`), portfolio listing (`/portfolio`), the current first project (`/portfolio/tunisiacars` from `data/projects.ts`), French homepage (`/fr`), and Arabic homepage (`/ar`). It intentionally does not crawl the sitemap. Use `--route` repeatedly or `--routes` with comma-separated paths to target another page. Add a representative route when a distinct service, article, or other page template is introduced.

The default run is mobile with Lighthouse simulated throttling and three sequential measurements per route. `--profile desktop` selects Lighthouse's desktop preset. `--runs 1` is useful for a quick check; use the same profile, Lighthouse version, routes, build, and environment when comparing changes. Multi-run summaries show the median and minimum-to-maximum range. A single run is labeled as such and has no meaningful variability range.

## Production server and build

Without `--base-url`, the runner starts `next start --hostname localhost` on port 3000 (or `--port`) and stops only the server it started. It reuses a server on that port only when its production build ID matches the local `.next/BUILD_ID` and every selected route returns a successful response. If the matching server redirects a selected route or otherwise fails, the runner reports that route and suggests another port rather than sending Lighthouse to an interstitial. It reuses an existing build by default. If there is no build, it runs `npm run build` once. Pass `--build` to force one fresh build for the session; the build is shared across all selected routes and runs.

With `--base-url`, the runner uses the supplied existing origin and does not build, start, or stop a server. Use a production-mode server, never `next dev`. For local testing, bind that server to `localhost` so locale rewrites stay on the same origin. For a local source change, build once before measurement or use `--build`; do not rebuild between routes.

## Metrics and interpretation

The runner saves Lighthouse's Performance-category report and summarizes supported values:

- LCP, CLS, TBT, FCP, Speed Index, Lighthouse performance score, and the server-response-time audit when present.
- JavaScript, image, font, and total resource transfer sizes plus request count from Lighthouse's resource summary.

Unavailable audits remain unavailable. Transfer values are Lighthouse's browser-measured laboratory resource sizes, while `.next` bundle statistics are build output and must not be presented as transfer sizes. The score is secondary and can change with Lighthouse versions. Lighthouse does not provide field INP: **TBT is a lab blocking-time diagnostic, not INP**.

For field context, the current official Core Web Vitals good thresholds are LCP ≤2.5s, INP ≤200ms, and CLS ≤0.1 at the 75th percentile, segmented by device ([web.dev](https://web.dev/articles/vitals)). Those are field thresholds. In this project, Lighthouse values above those references are advisory observations, not pass/fail gates. There are no strict score or byte budgets until comparable baselines justify them.

## Reports and failures

Reports are written to the ignored `.next/performance-reports/<UTC timestamp>/` directory. Each route/run produces `.report.json` and `.report.html` files; `summary.json` contains the metrics, medians, ranges, selected routes, and run settings. Keep reports outside version control.

Build, server, browser-launch, route, and Lighthouse execution errors exit nonzero. Performance advisories do not fail the command. The runner executes routes and repeated runs sequentially to reduce contention.

If Lighthouse reports `waiting for dynamic debugging port in chrome-err.log`, inspect the matching `/tmp/lighthouse.*/chrome-err.log`; Chrome's stderr contains the launch failure. On Linux, if system Chrome aborts on missing desktop settings schemas, the runner now prefers the existing Playwright Chromium automatically. An explicit `CHROME_PATH` still overrides it. A server startup error such as `listen EPERM` means the environment disallows local port binding; run the command in a permitted local environment or use `--base-url` for an already available production server. If a fresh Next.js build cannot fetch Google Fonts, use a permitted network environment for the build; browser measurements use the generated self-hosted font assets. If port 3000 is occupied, choose another `--port` or pass `--base-url` for an existing production server.

Use these reports for targeted investigations and pre-deployment checks. Real-user metrics, automated CI enforcement, and dashboards are outside this workflow.
