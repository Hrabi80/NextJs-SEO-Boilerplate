# Translation architecture

Co-Scaling uses next-intl for translated content and routing. Feature-specific JSON files live under `i18n/translations/<namespace>/`, with one `<locale>.json` file per supported locale (currently `en`, `fr`, and `ar`). Translation catalogs and localization-specific helpers belong under `i18n/`; do not put them in a root-level `messages/` directory.

`i18n/request.ts` validates the locale and loads the three namespaces as `Common`, `Landing`, and `Work`. `i18n/types.d.ts` derives message types from the English JSON files, and `lib/locales.ts` exposes shared locale types. `i18n/routing.ts` and `i18n/navigation.ts` handle localized URLs. `app/[locale]/layout.tsx` provides locale context with an empty client message catalog; server-rendered components translate labels and pass only needed strings to interactive children. Known locales are prerendered with `generateStaticParams`.

For async server components or metadata, use `const t = await getTranslations('Work')` from `next-intl/server`, then `t('title')`. Synchronous server components can use `useTranslations('Work')`. For a small client component pass translated strings as props; for larger interactive features use `useTranslations` inside a `NextIntlClientProvider` containing only that subtree's needed messages.

To add Services, create `i18n/translations/services/{en,fr,ar}.json` with matching keys, import its selected locale in `i18n/request.ts`, add `Services: typeof Services` to the augmentation in `i18n/types.d.ts`, and use `getTranslations('Services')`. Add its localized route and SEO metadata following `docs/multilingual-url-routing.md`.

For localized metadata, reuse `buildLocalizedAlternates` from `lib/seo/alternates.ts` with `getPathname`; the locale layout supplies the production `metadataBase`. Pass the explicit locale to server translations to preserve static rendering, and avoid adding caching directives for static local content.

ICU messages support interpolation (`Hello {name}`), pluralization (`{count, plural, one {# item} other {# items}}`), and rich text (`<strong>Important</strong>` via `t.rich`). Use next-intl formatting APIs such as `getFormatter()` for localized numbers, dates, and relative times. Arabic plural categories should reflect the translated content.

Run `npm run i18n:check` to check feature key structures and ICU syntax and arguments across the locale files. The checker resolves the ICU parser used by next-intl’s current dependency tree; revisit this integration when upgrading next-intl.

Missing keys or invalid ICU syntax produce next-intl errors: check the matching JSON namespace and message syntax. A missing client provider requires a correctly scoped provider; an incorrect language requires checking the URL and root locale. TypeScript namespace errors usually mean the namespace is absent from `i18n/types.d.ts`. To investigate client payloads, inspect the provider messages and rendered response; avoid passing the full catalog unnecessarily.

## Portfolio data

`data/projects.ts` defines project order, stable slugs, illustrations, screenshots, and live-site links. The portfolio index and the related-work grids reuse the same localized cards. Case-study copy lives under each project's `caseStudy` key in `i18n/translations/work`, and shared detail labels live under `Work.caseStudy`. Each project is prerendered once per supported locale.
