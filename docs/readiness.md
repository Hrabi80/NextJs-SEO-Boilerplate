# Boilerplate readiness backlog

**Build the publication controls first.** Keep Privacy, Terms, Careers, service examples, articles and project templates available to future developers. Each business should be able to publish a different subset without editing the component library. The release check should catch sample material before customers or crawlers see it.

This is an implementation backlog. The current starter already includes localized routing, a design system, typed content, form handling, metadata and structured data. Use the [project brief](project-brief.md) to capture client decisions and the [agent guide](../.agents/AGENTS.md) to keep the code consistent.

## P0 — before the next client launch

| Order | What to implement | Why here | Done when |
| --- | --- | --- | --- |
| 1 | Add a typed page registry with a logical route, template, translated editions, publication state, navigation placement and indexability. | Routing, menus, the footer and `app/sitemap.ts` use separate lists. The article and portfolio indexes are discoverable even with zero records. | A draft stays previewable by the team. A disabled page has no public entry point or sitemap row. An intentionally public noindex page remains reachable. The source templates survive every state change. |
| 2 | Add a production preflight for business facts and brand assets. | The starter uses `Example Studio`, `example.com`, a sample mailbox, agency services, public artwork, a fixed email image path and placeholder sector and language counts. | Missing origin, sample copy, old identity, broken images and unsupported claims produce actionable errors pointing to the source file. The same checks allow local previews. The rendered logo, sharing preview, byline and test email all identify the new business. |
| 3 | Finish the brand configuration and component examples. | Semantic tokens exist. Logo geometry, favicons, fonts, hero artwork, sharing cards and email colors still have separate owners. | Apply two contrasting brands through configuration, assets and tokens. Compare the same section gallery on mobile, desktop and RTL. No per-client copy of a CS primitive is needed. |
| 4 | Separate reusable content structure from approved copy. | Legal pages, service keys, article categories and messages still describe a sample agency. Every registered article is currently public. | Preserve legal layouts and supply reviewed jurisdiction, controller, retention and provider text per client. Draft articles, unverified claims, unfinished translations and missing case-study assets cannot leak into listings, search markup or menus. |
| 5 | Make installs and CI reproducible. | Two lockfiles are present and runtime versions are unpinned. Builds fetch Google Fonts. The SEO unit harness uses Node's module hooks. | Select one package manager, pin Node and package manager versions, verify a frozen install from a clean copy and automate the checks below. Use approved local fonts if builds must run offline. Test empty and populated catalogs. |
| 6 | Add launch and preview policies. | `app/robots.ts` currently allows crawling. Page metadata is indexable by default. The design preview and Careers have their own policies. | Private previews require access control. Public preview pages have an explicit noindex policy. Only approved production URLs appear in canonicals, sitemap and language alternates. Smoke-test the deployed headers and HTML. |
| 7 | Verify lead delivery or configure a simpler contact channel. | The form renders without backend credentials. Storage needs a database and the production rate-limit secret. Mail delivery has separate requirements. | A staged submission persists once, the team receives it, a failed notification can be recovered and a visitor can retry safely. A site without that backend presents a working contact option. No personal form data reaches analytics. |

### Suggested first acceptance test

Use two private fixture configurations. A single-language local service business publishes Home, About, Services, Contact, Privacy and Terms. A multilingual publisher also enables Articles and Portfolio and supplies one article in two languages. The same source tree builds both. Verify both brands, the navigation, direct URL responses, translated slugs, missing translations, empty states and the sitemap. Switching back restores the first site without deleting a file.

## P1 — quality checks to automate for every delivery

1. **Language links and redirects.** Build a language switcher's destinations from the same translation map used by the canonical links. On the current empty starter, 11 English-prefixed link destinations redirected once. Verify locale persistence, query strings, anchors, RTL and missing editions. Require direct links to available translations and permanent redirects from migrated public URLs.
2. **Search intent and editorial review.** Assign a topic, target reader, differentiating evidence and next action to each indexable page. Check repeated titles and descriptions, weak duplicate pages, orphan pages, meaningful internal links, author information, approved images and real modification dates. Review [Google's locale guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) and the [graph guide](SEO/structured-data.md).
3. **Rendered SEO regression tests.** Keep sitemap-wide graph and canonical checks. Add reciprocal HTML alternates, final URL and noindex checks, social image dimensions, unavailable translations, redirects and representative populated pages. Update the empty-only expectations in `tests/articles` for each fixture. Run the [Rich Results Test](https://search.google.com/test/rich-results) on eligible published examples.
4. **Accessibility and visual checks.** Add screenshot comparisons for the section library, long copy, keyboard focus, mobile consent states, highest zoom, reduced motion and Arabic. Test the full inquiry flow and error recovery. Include manual keyboard and screen-reader checks alongside the existing automated accessibility tests.
5. **Performance.** Track image and JavaScript size by template. Run repeatable mobile and desktop lab checks. After launch, measure the 75th percentile by device and aim for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. [Core Web Vitals guidance](https://web.dev/articles/vitals)
6. **Consent and measurement.** The tracking function is intentionally inert. Add a provider only when requested, with consent and withdrawal tests, stable event IDs and a documented conversion definition. A successful lead requires a stored request. Verify one event per success and no events for rejected or failed requests.

## P2 — reduce effort across projects

- **Component recipes.** Add copyable typed examples of complete landing, service, editorial and legal pages to the design preview. Include empty, long-text, RTL and no-image variants plus the files an agent should edit.
- **Project initialization.** Generate configuration, namespaces, theme files and placeholder asset references from an approved brief. Begin with a dry run and a diff. Repeating the command must preserve custom copy and reviewed changes.
- **Maintenance.** Version the starter, record upgrades, and document how client projects receive fixes without replacing brand files. Assign owners for dependency updates, error reporting, backups, restore drills and rollback.
- **Post-launch review.** Verify Search Console ownership, submit the production sitemap, inspect important URLs and review indexing, search queries, field performance and qualified inquiries after meaningful traffic accumulates. Compare against a dated baseline.

## Verification commands

From the starter root, with the selected dependencies and Playwright Chromium installed, run the following.

```sh
pnpm lint
pnpm check:translations
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm test:unit
pnpm build
pnpm exec next start --hostname localhost --port 3198
```

Use a second terminal for the production preview. Use the same hostname to start and request the server. In this environment binding directly to the numeric loopback address caused self-redirects on rewritten routes.

```sh
export SEMANTIC_BASE_URL=http://localhost:3198
export SEMANTIC_SKIP_WEBSERVER=1
pnpm test:semantic
pnpm test:articles
pnpm test:a11y
pnpm check:links -- --base-url "$SEMANTIC_BASE_URL"
```

Run the relevant form, layout, security and performance suites as well. Some tests exercise development-only examples. Check their target before running them. Record external checks, any skipped tests and the exact build reviewed.
