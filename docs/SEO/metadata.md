# Centralized page metadata

For on-demand rendered semantic regression checks across published sitemap routes, see [semantic regression validation](./semantic-validation.md).

This guide explains [`lib/seo/metadata.ts`](../../lib/seo/metadata.ts), the shared helper used by public pages to build their Next.js metadata. Page files still fetch translations and resolve page data; the helper formats those values into canonical, language, robots, Open Graph, and Twitter metadata.

## The metadata function

### `createPageMetadata(options)`

Call this from a route's `generateMetadata()` after resolving translations and any route-specific data. It returns Next.js's native `Metadata` object synchronously.

```ts
return createPageMetadata({
  locale,
  href: "/portfolio",
  title,
  description,
});
```

The required options are:

| Option        | Purpose                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `locale`      | The validated application locale (`en`, `fr`, or `ar`).                                          |
| `href`        | The logical route identifier from next-intl, optionally with its dynamic parameters.             |
| `title`       | The already localized page title. Existing translations include the company name where intended. |
| `description` | The already localized page description.                                                          |

The page should not assemble canonical or social metadata itself. For example, the project page gets its localized title and description from translations, then passes its stable slug in `href`:

```ts
return createPageMetadata({
  locale,
  href: { pathname: "/portfolio/[slug]", params: { slug: project.slug } },
  title,
  description,
  type: "article",
  image: {
    url: project.screenshots.overview,
    alt: imageAlt,
    width: 1260,
    height: 840,
    type: "image/webp",
  },
});
```

## How URLs and alternates are built

The helper uses `getPathname()` from `i18n/navigation.ts` for the page's logical `href`. That function applies the mappings from `i18n/routing.ts`, so English remains unprefixed, French uses `/fr`, Arabic uses `/ar`, and translated pathnames such as `/fr/realisations` come from the routing configuration.

It passes the resolved path for every supported locale to `buildLocalizedAlternates()` in `lib/seo/alternates.ts`. That utility returns:

- `canonical`: this page's URL in the current locale.
- `languages`: the same logical page in each supported locale, plus English as `x-default`.

These are relative paths in page metadata. The locale layout sets `metadataBase` using `siteConfig.url` from `config/site.ts` (`https://co-scaling.com`), and Next.js resolves those paths to absolute URLs in rendered metadata. Do not concatenate locale prefixes or add another metadata URL builder. The current implementation assumes each registered public route exists in all three locales; only advertise an alternate when that translated route actually exists.

## Indexing rules

The `index` option defaults to `true` and `follow` defaults to `true`. The effective index decision is the page's `index` option; there is no deployment-wide indexing environment gate.

Set `index: false` for a page that should not be indexed. The helper preserves the requested `follow` value. This controls search indexing, not access or authentication.

For eligible pages, the helper also emits Google's large image, long snippet, and video preview directives. It does not duplicate those settings in a separate `googleBot` object.

```ts
return createPageMetadata({ locale, href: "/privacy", title, description, index: false });
```

The internal design-system route has a separate root layout with `noindex,nofollow` metadata. It does not use this public-page helper.

## Open Graph and Twitter defaults

`type` defaults to `"website"`. The helper creates complete Open Graph fields from the page inputs:

- Title and description use the localized values passed by the page.
- URL is the page's canonical path.
- Site name comes from `siteConfig.name`.
- Locale uses the Open Graph regional format: `en_US`, `fr_FR`, or `ar_TN`.
- Alternate locales contain the other supported languages, not the current one.
- Images use the page image or the shared `/opengraph-image.png` default (1200×630 PNG), including its known dimensions, format, and alt text.

Application language and hreflang remain `en`, `fr`, and `ar`; regional Open Graph locale codes do not change routing or language metadata.

Twitter reuses the same title, description, and image list, and defaults to `summary_large_image`. Pass `twitter: { site, creator }` only when verified account handles exist. Do not invent social handles.

For a custom sharing image, pass a string URL or an object with `url` and any known `alt`, `width`, `height`, or `type`. Do not guess image dimensions. The selected image is shared between Open Graph and Twitter by default. A page can choose a localized image using its already-resolved locale and content data, then pass the resulting image object to the helper; keep the alternative text localized too.

## SEO asset locations

| File                         | Purpose                                              | Verified details                                                                            |
| ---------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `public/opengraph-image.png` | Shared default Open Graph and Twitter image          | PNG, 1200×630; public URL is `/opengraph-image.png`.                                        |
| `public/brand/mainLogo.png`  | Organization logo referenced by Organization JSON-LD | The JSON-LD builder resolves `siteConfig.logo.light` to an absolute URL using `siteConfig.url`. |
| `app/favicon.ico`            | Browser favicon                                      | ICO containing 16×16 and 32×32 images.                                                      |
| `app/icon.svg`               | Scalable site icon                                   | SVG using the current Co-Scaling mark.                                                      |
| `app/apple-icon.png`         | Apple Touch Icon                                     | PNG, 180×180.                                                                               |
| `public/brand/`              | Original Figma brand exports                         | Keep the original PNG exports; use them only when a concrete consumer needs them.           |

The untouched brand exports are `SecondaryLogo.png` (144×144), `mainLogo.png` (160×160), and the horizontal `headerLogoWithBg.png` and `blueBgLogo.png` (both 361×112). They remain available under `/brand/`. The higher-resolution `public/logo.png` remains the Organization logo, the existing app icons remain the browser and Apple icons, and the existing 1200×630 social image remains the shared preview.

For a new image composed specifically for link sharing, use 1200×630 pixels and export PNG or JPEG. Keep page screenshots in their original format and dimensions when they are the most accurate image for that page.

The default social image stays in `public/` so it is a static asset referenced by metadata, rather than a file-based metadata convention. Next.js gives file-based metadata higher priority than `generateMetadata()`. A root `app/opengraph-image.png` would therefore override page-specific Open Graph images generated by `createPageMetadata()`. Place a future route-specific `opengraph-image.*` file only when that route intentionally uses the file-based image as its Open Graph source. Add a matching `twitter-image.*` only if Twitter should use that same file-based convention.

Relative public image paths are resolved against `metadataBase` from `siteConfig.url`; do not concatenate the production origin or locale prefix manually. The organization logo is explicitly made absolute for JSON-LD.

## Future dynamic social images

For a future page that genuinely needs an image generated from its route data, use Next.js's `opengraph-image.tsx` convention in the most specific route segment and `ImageResponse`. Next.js statically optimizes generated images by default when they do not use request-time APIs or uncached data. File-based metadata takes precedence for that image field, so do not add it alongside a competing helper image without deliberately deciding how Open Graph and Twitter should match.

## Validation

Check each asset's actual dimensions, format, and public URL before adding it to metadata. Inspect rendered English, French, and Arabic pages and confirm that `og:image` and `twitter:image` resolve to the intended absolute URL, with accurate alt text and known dimensions. Verify the favicon, SVG icon, Apple Touch Icon, and Organization JSON-LD logo at their public URLs. Use the social platform's preview/debugging tool when available; do not infer appearance from the filename alone.

## Article and publisher fields

Set `type: "article"` only when the page represents an article. Optional `article` fields are copied into Open Graph article metadata:

```ts
article: {
  publishedTime,
  modifiedTime,
  authors,
  section,
}
```

Only provide values supported by real content. Top-level `authors`, `creator`, and `publisher` are also optional native Next.js metadata fields; omit them unless they are accurate. The portfolio case studies use the article Open Graph type but do not invent dates or authors.

## Metadata inheritance

The locale layout owns `metadataBase`, the site name, localized root defaults, and the default social image. Next.js may replace nested objects such as `openGraph`, `twitter`, or `robots` rather than deeply merging them. `createPageMetadata()` therefore returns complete page-level objects with the relevant URL, site identity, locale, image, and card fields instead of expecting those nested values to be inherited.

The helper does not set a title template. Existing localized titles already contain “Co-Scaling” where appropriate; adding a template could duplicate the brand. When updating the helper, preserve all shared Open Graph/Twitter fields and the page-level indexing decision.
