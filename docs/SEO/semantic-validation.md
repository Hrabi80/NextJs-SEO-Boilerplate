# Semantic and accessibility regression validation

The on-demand Playwright suite checks rendered public pages for semantic regressions. It uses the existing `@playwright/test` dependency and Chromium; it does not run during lint, build, or development startup.

## Setup and commands

Install the Chromium browser once if Playwright reports it is missing:

```bash
npx playwright install chromium
```

Run the full sitemap suite, which starts a local Next.js development server and reuses an already-running server when possible:

```bash
npm run test:semantic
```

Select one or more routes with comma-separated paths. Paths may be localized, dynamic, or not yet present in the sitemap:

```bash
SEMANTIC_ROUTES="/fr/realisations,/ar/أعمالنا/example-project" npm run test:semantic
```

Set `SEMANTIC_BASE_URL` to test another local or deployed server. For example, `SEMANTIC_BASE_URL=http://localhost:3100` selects a different local port; `SEMANTIC_BASE_URL=https://preview.example.test SEMANTIC_SKIP_WEBSERVER=1` tests an already-running remote target without starting Next.js.

## Coverage and route discovery

The suite requests `/sitemap.xml`, reads the published `<loc>` URLs and their `hreflang` alternates, deduplicates targets, and navigates to their paths on `SEMANTIC_BASE_URL`. This automatically includes newly published sitemap routes and localized or dynamic URLs without a second route registry. Sitemap failures and routes that return an HTTP error fail with the target URL.

Each page is checked for exactly one non-nested `main`, unique HTML IDs, exactly one `h1`, a matching `html[lang]`, the expected `html[dir]` (`rtl` for Arabic and `ltr` otherwise), and a skip link whose `#main-content` destination exists exactly once. Pages must load successfully before semantic assertions run.

Skipped heading levels are printed as advisory findings and do not fail the suite. Other failed assertions include the page path and the violated convention. Playwright keeps traces and screenshots for failures under the ignored `test-results/` directory; normal success output uses the concise dot reporter.

## Extending the suite

Add focused assertions to `tests/semantic/assertions.ts` and keep page navigation and discovery shared in `tests/semantic/semantic.spec.ts`. For accessibility or technical SEO checks, reuse this Playwright config, sitemap target discovery, and local server lifecycle. Keep checks narrowly scoped and distinguish blocking assertions from advisory observations. The semantic assertions do not run axe, audit link destinations, or validate every SEO metadata field.

Run the full suite before deployment when the public page set changes. For a specific regression, use `SEMANTIC_ROUTES` to validate only the relevant paths.

## Accessibility and interactions

`npm run test:a11y` runs axe-core WCAG 2.2 Level A and AA scans plus focused keyboard and component interaction tests. The sitemap scan covers every published localized URL, including dynamic project pages. It checks axe rules for color contrast, accessible names, form labels, image alternatives, ARIA relationships, and the other rules included by the selected WCAG tags. `SEMANTIC_ROUTES` narrows the page scans while the shared-component interaction checks continue to use their representative routes.

```bash
npm run test:a11y
SEMANTIC_ROUTES="/fr/realisations" npm run test:a11y
```

Axe failures name the route, rule, impact, affected selectors, failure details, and axe help link. Fix the underlying markup or styling; do not disable a rule to make a run pass. A justified exception must be narrow, documented beside the test, and supported by a specific reason. Axe results are automated findings, not a complete WCAG conformance determination. Manually check keyboard behavior, focus order and visibility, zoom/reflow, screen-reader output, and context-dependent contrast.

Interaction coverage currently exercises skip-link keyboard activation; desktop services and mobile navigation; language-switcher names and arrow-key navigation; cookie-preview dismissal, accept/reject, and preference controls; and `CSField` required state and label association. Add focused tests to `tests/a11y/interactions.spec.ts` when shared interactive components change. Keep tests on representative pages and viewports, and do not repeat identical interaction scenarios across every sitemap URL.

The cookie panel is a non-modal complementary region, so tests do not expect dialog focus trapping or automatic focus transfer; reopening settings leaves focus on the persistent footer control. Cookie interaction checks use the development-only `?cookiePreview=1` route state. The `CSField` example is covered on the existing design-system route, which is not part of the public sitemap scan.

Run `npm run test:semantic` independently for the existing semantic regression assertions. The accessibility suite is on demand and recommended before deployment; it is not part of lint, build, development startup, or a combined quality gate.
