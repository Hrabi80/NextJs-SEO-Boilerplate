# Building a site from this starter

Start with the business's [project brief](../docs/project-brief.md), approved copy, assets and design references. The sample agency shows one way to compose the site. Preserve the templates, including Privacy and Terms. Change which pages a client publishes independently from the reusable library. Keep unapproved examples, testimonials, project metrics and legal claims out of a launch.

## How to work in this codebase

- Read the installed Next.js guide for version-sensitive changes. Use strict TypeScript and the `@/` alias. Follow nearby files for naming and formatting. Prefer Server Components. Put interactive behavior on the smallest component that needs it.
- Keep route validation, static params and metadata in `app/[locale]/.../page.tsx`. Compose the page in `view.tsx`. Put content mapping and graph composition in `features/<feature>/`, shared records in `data/` and domain types in `types/`. Keep presentation props with their component.
- Start from [the component inventory](../docs/design-system.md) and inspect `/design-system` locally. Reuse `components/ui` primitives, `components/heros` and `components/site` sections. Pass typed, display-ready props. Use the centered, split or default hero, `CSContentSection`, a listing and `CSBannerSection` where appropriate. New top-level sections own their `CSSection` and `Container`. Keep page-specific copy and translation keys out of UI primitives.
- Adapt semantic tokens in `styles/tokens.css` and their mappings in `app/globals.css`. Keep `lib/design-tokens.ts`, component previews and the design-system guide aligned. Use existing semantic classes, focus and motion conventions. Preserve the CS component names when changing a client brand.
- Keep one meaningful H1, heading order, unique IDs, skip navigation, visible focus, logical spacing and RTL support. Check the first visit with the consent panel, keyboard navigation, reduced motion and a narrow viewport.

## Where a new business goes

1. Set public facts in `config/site.ts`. The translation loader resolves `[[siteName]]` in localized copy and raw lists. Use standard ICU arguments for per-message values. Replace the sample logo artwork, icons, sharing image, email visuals, hero illustration and stock copy. Check the visible brand against metadata and email output.
2. Map each business goal to an existing page and section before adding routes. For a new service, start with `data/services.ts`, `data/service-icons.tsx` and the landing translations. Only map real service detail pages in `data/service-pages.ts`. See [articles](../docs/articles.md) and [structured data](../docs/SEO/structured-data.md).
3. Use `i18n/routing.ts`, `i18n/navigation.ts` and `lib/locales.ts` for pathnames and language behavior. Register new namespaces in both `i18n/request.ts` and `i18n/types.d.ts`. Keep translated editions, canonical URLs, alternates, navigation, sitemap entries and JSON-LD consistent.
4. For new public forms follow [forms](../docs/forms.md), [backend](../docs/backend-architecture.md) and [security](../docs/security.md). Keep secrets server-side. Validate on the server before persistence, check the honeypot and rate limits, use parameterized queries, and keep personal data out of diagnostics and analytics.

## Before handing off

Run the relevant lint, type, translation, unit, build and rendered checks in the [readiness checklist](../docs/readiness.md). Use the full sitemap for changes affecting routes or the site identity. Record which tests ran, real blockers, assumptions and unverified content. Never publish a sample as a finished client site.
