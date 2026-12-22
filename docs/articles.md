# Articles

A reusable, multilingual editorial foundation: a listing page with category filters, a detail template, typed local content, localized slugs, and integration with the existing SEO, sitemap, formatting, and 404 foundations. Adding an article means adding data. No component or page changes.

Editorial standards (tone, structure, sources, code samples, translations) are in [ARTICLE_GUIDELINES.md](ARTICLE_GUIDELINES.md). Read them before writing or revising an article.

## File organization

```text
types/article.ts                         Content model (blocks and translations)
data/articles/
  index.ts                               Registry of every article
  categories.ts                          Ordered list of categories (listing filters)
  <article-id>/
    index.ts                             Language-independent facts: dates, author, category, cover
    en.ts | fr.ts | ar.ts                One file per translation: slug, title, body, FAQ, SEO overrides
features/articles/
  services/
    catalog.ts                            Article listing and lookup
    utils/
      localization.ts                     Translation lookup and ordering helpers
      slug-lookup.ts                      Localized slug resolution
    paths.ts                              Logical localized article hrefs
    recommendations.ts                    Related article selection
    reading-time.ts                       Reading-time estimate
  article.mapper.ts                      Data → presentation props (formatting, link resolution)
  structured-data.ts                     JSON-LD graphs for the listing and detail pages
app/[locale]/(marketing)/articles/
  page.tsx | view.tsx                    Listing
  [slug]/page.tsx | view.tsx             Detail template
i18n/translations/articles/<locale>.json UI labels: headings, categories, reading time
```

Reusable components:

| Component | Location | Role |
| --- | --- | --- |
| `CSArticleCard` | `components/site/cards/ArticleCard` | Cover, date · category · reading time, title, summary. The title link is stretched over the card: one focus target, no nested links. |
| `CSArticleGrid` | `components/site/listings/articleGrid` | Responsive list of cards: 1, 2, then 3 columns. |
| `CSArticleGridSection` | `components/site/ArticleGridSection` | Section around the grid. Listing: no heading, category filters and an empty state. Related articles: heading, hidden when empty. |
| `CSArticleFilter` | `components/site/ArticleFilter` | Client-side category filter buttons over a server-rendered grid, with a live result count and an empty state. |
| `CSArticleHeader` | `components/site/ArticleHeader` | Breadcrumb, category, the page `h1`, summary, publication facts, cover. Two columns on desktop. |
| `CSArticleContent` | `components/site/ArticleContent` | Server-rendered body in a reading-width column, with an optional side column. |
| `CSArticleAside` | `components/site/ArticleAside` | “On this page” section links, category, and a call to action to the contact page. |
| `CSBreadcrumb` | `components/site/breadcrumb` | Shared breadcrumb, also used by `CSInformativeHeader`. |
| `Faq` | `components/site/Faq` | Existing native `<details>` FAQ section, reused for article FAQs. |

## Creating an article

1. Create `data/articles/<id>/`. The `id` is permanent and shared by every translation.
2. Add `index.ts`:

   ```ts
   export const myArticle = {
     id: "my-article",
     publishedAt: "2027-01-15",  // YYYY-MM-DD
     updatedAt: "2027-02-01",    // optional, only for meaningful updates
     author: { type: "organization" }, // or { type: "person", name: "…", url?: "…" }
     category: "web-development", // "web-development" | "seo" | "cms" | "ai"
     coverImage: { src: "/images/articles/my-article.webp", width: 1600, height: 900 },
     translations: { en, fr, ar },
   } as const satisfies ArticleDefinition;
   ```

3. Add one file per available language (`en.ts`, …), typed with `satisfies ArticleTranslation`.
4. Register the article in `data/articles/index.ts`.
5. Review it in the browser before registering it as an article.

`satisfies` makes the compiler check every field, block and link target.

Every registered article is public, indexable, included in the sitemap and represented in Article JSON-LD.

## Translations and localized slugs

- Each translation has its own `slug`: lowercase words separated by hyphens, in the language's script (`fondations-seo-technique`, `أساسيات-السيو-التقني`). Slugs must be unique across all languages. Never change a published slug.
- The `articles` segment itself is localized in `i18n/routing.ts` (`/ar/المقالات/…`).
- A missing language key in `translations` means the article does not exist in that language. It then has no page, hreflang alternate or sitemap entry in that language, and it is not listed there.
- Language switching: the switcher keeps the current slug, and the detail page resolves it.
  - Another language's slug for an article that has a translation here: permanent redirect (308) to the translated slug.
  - An article with no translation in this language: temporary redirect (307) to this language's articles listing.
  - Anything else: HTTP 404, through the existing not-found foundation.

  Every language's slugs are prerendered under every locale, so these redirects are served statically.

## Content

The body is an array of typed blocks; see `types/article.ts`.

| Block | Renders |
| --- | --- |
| `intro` | Highlighted opening paragraph (use once, first) |
| `paragraph` | Paragraph |
| `heading` (`level: 2 \| 3`) | Section `h2` / subsection `h3` |
| `list` (`ordered?`) | `ul` / `ol` |
| `quote` (`cite?`) | `figure` with `blockquote` |
| `image` (`width`, `height`, `alt`, `caption?`) | Optimized image in a `figure` |
| `code` (`language?`, `caption?`) | Left-to-right, keyboard-scrollable `pre`, lightly syntax highlighted |
| `table` (`caption`, `head`, `rows`) | Captioned table in a keyboard-scrollable region; the first cell of each row is a row header |

Code `language` is one of `ts`, `tsx`, `js`, `json`, `css`, `bash`, `http` or `text`. Highlighting runs on the server (`components/site/ArticleContent/highlight.ts`): a small tokenizer that colors comments, strings, keywords, numbers and property names with semantic tokens. It ships no client JavaScript and no HTML strings. Keep samples short (see the guidelines).

Text fields, list items and table cells accept a plain string or an array of inline nodes: `strong`, `em`, `code` (isolated left to right, useful for Latin terms in Arabic text) and `link`. Link targets are typed:

```ts
{ type: "link", text: "CMS solutions", href: { route: "/cms-solutions" } }    // localized site page
{ type: "link", text: "Payload CMS", href: { article: "payload-cms-content-control" } } // localized article
{ type: "link", text: "TunisiaCars", href: { project: "tunisiacars" } }        // localized portfolio case study
{ type: "link", text: "Next.js docs", href: "https://nextjs.org/docs" }         // external, new tab
```

An article link whose target is not available in the current language falls back to that language's listing, so content never produces a broken link. There is no HTML or Markdown parsing and no `dangerouslySetInnerHTML`.

## “On this page”, category and call to action

Every level-2 heading gets an anchor generated from its text, in the heading's own script: `Make every page crawlable` → `#make-every-page-crawlable`, `قاعدة شيفرة واحدة لكل اللغات` → `#قاعدة-شيفرة-واحدة-لكل-اللغات`. Duplicates get a numeric suffix (`mapArticleBody` in `article.mapper.ts`). The side panel lists these sections as plain in-page links: they need no JavaScript, and headings keep clear of the sticky navbar when reached. Rewording a heading changes its anchor. To keep a shared deep link working, set an explicit id:

```ts
{ type: "heading", level: 2, text: "Use clear, stable URLs", id: "stable-urls" }
```

The panel also shows the article category and a call to action leading to the localized contact page. Its labels and copy live in the Articles translations (`tocLabel`, `categoryLabel`, `cta*`). On large screens the panel sits in a sticky column beside the text. On small screens it appears before the body. `pnpm check:links` reports any section link whose anchor is missing.

## Categories and listing filters

Each article has one primary `category`: `web-development`, `seo`, `cms` or `ai`. The type is `ArticleCategory` in `types/article.ts`; the ordered list used by the filters is `data/articles/categories.ts` (a compile-time check keeps both in sync); labels are `categories.<key>` in the Articles translations. Labels appear on cards, the article header, the side panel and the Open Graph `article:section`.

The listing shows filter buttons above the grid: All, then every category, even one without articles yet. Every card is in the server-rendered HTML, so the listing is complete and crawlable without JavaScript. `CSArticleFilter` (a small client component) toggles the `hidden` attribute of non-matching list items through their `data-filter-value`, announces the result count in a polite live region, and shows a localized empty state with a button back to All. The buttons are native toggle buttons (`CSChip`, `aria-pressed`) in a labelled group. Filters change no URL: there are no category pages or query strings, and `/articles` stays the only canonical listing.

## FAQs

Add `faq: [{ question, answer }]` to each translation. The section renders with the existing `Faq` component (native `<details>`, keyboard accessible, answers in the initial HTML) and is omitted when the list is empty. The FAQ remains visible within the article. Its questions do not create a separate page entity.

## Cover images

Put images under `public/` (for example `public/images/articles/`) and record their intrinsic `width` and `height`, which prevents layout shift. `coverAlt` is per translation. Cards use a 3:2 frame: the default `fit: "cover"` crops photos to fill, and `fit: "contain"` shows illustrations and screenshots whole on the brand background. The header shows the full image at its own ratio, loaded eagerly as the likely LCP element. Card and inline images are lazy-loaded.

For social previews, prefer raster covers of at least 1200×630. SVG covers fall back to the default Open Graph image. The starter catalog is empty. Supply a real cover for each published article.

## Reading time

Computed from the title, body text, captions, table cells and FAQ of each translation at 200 words per minute, rounded up, with a minimum of 1 minute (`getReadingTimeMinutes`). Code samples count only through their captions. Labels use ICU plurals (including Arabic dual forms), and the number is formatted with `formatNumber`, so Arabic keeps Western digits.

## SEO and sitemap

- **Metadata:** `createPageMetadata()` with `localizedHrefs` gives article-specific title (or `seo.title`), description (or `seo.description`), canonical URL, hreflang for available translations only, Open Graph `article` fields (published and modified time, author, section) and the cover as the social image.
- **Structured data:** the listing emits a `CollectionPage` and adds an `ItemList` when entries exist. Detail pages emit `WebPage` + `BreadcrumbList`, plus `BlogPosting` (headline, description, image, dates, author, publisher, `mainEntityOfPage`, `inLanguage`) only for published articles. The organization author and publisher reuse the global Organization ID. Use optional `topics.about` and `topics.mentions` keys from `data/seo-topics.ts`. A heading marked `purpose: "references"` makes external source links in the following lists eligible for citations. See [structured data](SEO/structured-data.md).
- **Sitemap:** `app/sitemap.ts` lists `/articles` in every language and one entry per available translation of each published article, with `lastmod` and language alternates.
- Every listing and published article page is prerendered (`ensureStatic = "navigation"` on the detail route), and unknown slugs return a real 404.

## Related articles

The three most recent other articles available in the same language, newest first (`getRelatedArticles`). The section is hidden when there are none.

## Customizing for another project

- **Categories:** edit `ArticleCategory` in `types/article.ts`, `data/articles/categories.ts` and `categories` in the Articles translations.
- **Localized path:** change the `/articles` entries in `i18n/routing.ts`.
- **Template:** reorder or remove sections in `app/[locale]/(marketing)/articles/[slug]/view.tsx`. Components only receive presentation props.
- **Reading speed:** `WORDS_PER_MINUTE` in `features/articles/services/reading-time.ts`.

## Verification

```bash
pnpm build && pnpm start
SEMANTIC_BASE_URL=http://localhost:3000 SEMANTIC_SKIP_WEBSERVER=1 pnpm test:articles
pnpm check:links -- --base-url http://localhost:3000
pnpm check:translations
```

The starter's `test:articles` assumes an empty catalog and checks empty states, unknown slugs, sitemap entries and FAQ omission. When adding real articles, adapt these assertions and test translated pages with the full sitemap graph check.

## Current limitations

- No pagination, search, category pages, tags, sharing buttons, reading-position highlighting in “On this page”, or scheduled publishing. Category filtering is client-side only and is not reflected in the URL.
- Related articles are recency-based, not topic-based.
- The language switcher reaches a translated article through one redirect, because it does not know other languages' slugs. English adds a second hop through the existing `/en/…` prefix redirect. Hreflang links and the sitemap point directly at the final URLs.
- `generateStaticParams` prerenders every slug under every locale (articles × languages²). That is fine for a showcase site; revisit it for hundreds of articles.
- Syntax highlighting is a lightweight tokenizer, not a full grammar. It is meant for short samples.
- FAQs render after the body, so a body section such as “Key takeaways” appears before the FAQ.
