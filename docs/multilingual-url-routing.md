# Co-Scaling — Multilingual URL Routing Architecture

## Next.js Layout Conventions

App Router layouts wrap a route segment and its descendants, providing shared structure across related pages. The public root layout, `app/[locale]/layout.tsx`, provides the site shell and `<main>`; `app/(dev)/layout.tsx` is a separate root for internal previews. Use the nearest appropriate shared parent for common structure. Keep a single page's content, container, spacing, and background in its `view.tsx` or page component.

Add a nested layout when a route subtree has a meaningful shared or persistent responsibility: for example, a dashboard shell with navigation and a sidebar shared by several child routes, or a route-specific provider whose state should persist between those routes. A layout that only forwards `children`, adds padding for one page, or repeats a parent landmark adds nesting without a useful route responsibility. Do not create one merely because a route folder exists.

During client-side navigation between routes sharing a layout, Next.js preserves that layout and its client state rather than rerendering it for each child page. Do not rely on it to refresh page-specific data on every navigation; load that data in the page or use an appropriately updating component. Persistence is scoped to the shared layout: navigating across the project's separate root layouts causes a full page load. Avoid adding another `<main>` inside the public locale layout's landmark; the separate development root does not supply one.

Before creating a nested `layout.tsx`, check:

- Does the route subtree need shared UI, a provider, or state that should persist across child navigation?
- Is this the nearest appropriate shared parent, and does it avoid duplicating an existing shell or landmark?
- Can single-page composition or styling stay clearly in the page or its view instead?
- Does any data in the layout remain correct when the layout is reused during navigation?
- Does the layout add a real responsibility beyond forwarding `children`?

Localized URLs make page addresses meaningful to visitors and search engines. English is the default and has no prefix; French and Arabic use `/fr` and `/ar`. Internal route identifiers stay English, so one implementation serves all translations. `i18n/routing.ts` centralizes the mapping, locales and prefix policy. Browser preferences and cookies do not override the URL.

```mermaid
flowchart TD
  A[Incoming URL] --> B[Next.js Proxy]
  B --> C[next-intl routing configuration]
  C --> D[Internal Next.js route]
  D --> E[Existing page.tsx]
  E --> F[Existing view.tsx]
```

## Files and request flow

- `i18n/routing.ts`: locales, default, pathnames and deterministic prefix policy.
- `i18n/navigation.ts`: shared `Link`, `redirect`, `usePathname`, `useRouter` and `getPathname`.
- `i18n/request.ts` and `next.config.ts`: next-intl request configuration and plugin. Feature translations from `i18n/translations/` are loaded by `i18n/request.ts`.
- `proxy.ts`: delegates rewrites and redirects to next-intl while excluding the existing `/design-system` route.
- `app/[locale]/layout.tsx`: validates locale, supplies document language and direction, and provides the client locale; known locales are prerendered.
- `components/site/navbar/language-switcher.tsx`: shared desktop and mobile language selection.
- `app/[locale]/(marketing)/portfolio/`: server-rendered portfolio index and case studies, with localized metadata on each route. `app/[locale]/layout.tsx` sets `metadataBase` to the production origin `https://co-scaling.com`.
- `lib/seo/alternates.ts`: generates canonical and language-alternate paths for all configured locales, including `x-default` for the default locale.
- `app/sitemap.ts`: emits absolute URLs for the explicitly published routes, with localized alternates from `buildLocalizedAlternates()` and project details from `data/projects.ts`.
- `app/robots.ts`: allows public crawling and advertises the canonical sitemap. The design-system route keeps its `noindex,nofollow` metadata and remains crawlable so crawlers can read that directive.

`/portfolio`, `/fr/realisations`, and `/ar/أعمالنا` all resolve to `app/[locale]/(marketing)/portfolio/page.tsx`, with `en`, `fr`, and `ar` respectively. Each can also take a project slug, such as `tunicab`, to resolve to the corresponding case study. Unicode may appear percent-encoded in the browser or HTTP response; it denotes the same path. The proxy redirects redundant default-locale prefixes and old localized internal paths to their public forms.

Add published routes to the explicit static route list in `app/sitemap.ts` after confirming their implementations and translations. Its dynamic portfolio URLs use `data/projects.ts`; do not copy project slugs or translated pathnames into another list. Sitemap entries omit `lastModified` because no stable page modification dates are currently maintained.

## Switching languages

The switcher uses `usePathname()` to obtain the internal route template, `useParams()` for dynamic parameters, and `getPathname()` to generate the target for the selected locale. Normal clicks use client navigation and preserve the query string and fragment. Links remain usable for open-in-new-tab. A case study keeps its project slug when switching languages.

## Add a Services page

1. Create `app/[locale]/services/page.tsx`, and a sibling `view.tsx` if it helps separate presentation. Validate `params.locale` with `isLocale` and use next-intl translations as needed.
2. Add a mapping to `i18n/routing.ts`:

```ts
"/services": { en: "/services", fr: "/services", ar: "/خدماتنا" },
```

3. Use `<Link href="/services">Services</Link>` from `@/i18n/navigation`, or `getPathname({locale, href: "/services"})` when an existing component requires a string. The global switcher automatically uses the registered mapping.
4. In `generateMetadata`, call `buildLocalizedAlternates(locale, language => getPathname({locale: language, href: "/services"}))` and provide localized title, description and social metadata. For dynamic routes, pass the typed `href` with its parameters to `getPathname`. Ensure every alternate exists before publishing. Relative paths resolve against the shared `metadataBase`; do not construct locale prefixes or another origin.
5. Build and check direct requests, refresh, switches in both directions, HTML canonical and hreflang, and RTL. Check build output for static prerendering.

## Rules and troubleshooting

Never concatenate locale prefixes or hardcode localized URLs in components. Register public routes centrally, use shared navigation, keep one page implementation and stable dynamic slugs, and separate presentation from routing. Preserve Server Components and static generation where possible.

Portfolio uses the Metadata API for canonical and reciprocal hreflang links; `alternateLinks: false` prevents duplicate next-intl proxy headers. Other pages need their own Metadata API alternates when they are ready to advertise equivalent routes. The locale layout's `generateStaticParams` and explicit locale translations allow Portfolio to prerender; its local content needs no custom caching or revalidation. Nested social metadata is replaced by Next.js, so carry forward shared parent defaults when defining page-specific Open Graph or Twitter fields.

- Switch returns home: check that the switcher receives the current internal pathname and that it is registered.
- French URL shows English: verify proxy matching, locale validation and the dictionary selected by the route parameter.
- Localized URL returns 404: check the mapping, underlying English route and proxy matcher. A mapped template does not create a page.
- Incorrect hreflang: check the layout's `metadataBase`, the mappings and page metadata; do not also enable proxy alternate headers.
- Lost dynamic parameters: pass `useParams()` with the internal pathname template to `getPathname`.
- Static rendering changes: inspect build output and avoid request-dependent APIs in server layouts; retain `generateStaticParams` and locale setup.
