# Structured data for a new site

Every published page has one server-rendered JSON-LD graph. The page describes that language's content. The publisher, website, offers and delivered projects keep stable identities across translations. The starter has an organization publisher. Adapt that model for a personal site or another publisher type before launch.

## First configuration

1. In [site configuration](../../config/site.ts), replace the sample name, HTTPS origin and mailbox. Use the bare origin without a path. The translation loader resolves `[[siteName]]` for metadata, visible text and raw content. Rewrite the sample business copy in every published language.
2. Supply a real public logo at `logo.light` and its intrinsic pixel dimensions if known. Blank logo paths, empty profiles, missing contact channels and the sample mailbox are omitted. Set `contact.languages` to languages the team actually supports. Only enter verified identity URLs under `social`.
3. Update [topics](../../data/seo-topics.ts) and [service page mappings](../../data/service-pages.ts) when changing the sample offerings. Leave organization expertise empty until supported by the About content. Do not infer clients, team credits, reviews, locations or prices.
4. Check the graph against the visible page, its canonical tag, the sitemap and the other language versions. A reference to an entity defined on a different page is intentional. Every internal reference should resolve within the published site.

## Ownership and relationships

| Template | Generated markup | Source of truth |
| --- | --- | --- |
| Home | `Organization`, `WebSite`, `WebPage` and an optional catalog reference | Site configuration, locales and rendered services |
| About and Contact | `AboutPage` or `ContactPage` with the organization as main entity | Translated page copy and public identity |
| Services | `CollectionPage` with a nonempty `OfferCatalog` and ordered offers | The exact service cards in [the company view](../../features/company/pages.tsx) |
| Service detail | `WebPage` and a shared `Service`, optionally a breadcrumb, related service, audience, links and topics | [Commercial page composer](../../features/service-pages/structured-data.ts) plus the feature's view data |
| Articles and portfolio | `CollectionPage` with an ordered `ItemList` only when entries exist | Visible, localized grid order |
| Article | Localized page and `BlogPosting`, breadcrumb, cover `ImageObject`, author, publisher and optional citations | [Article records](../../types/article.ts) and visible category label |
| Case study | Written case study and delivered work as separate entities, breadcrumb and optional verified client | [Project record](../../types/project.ts), displayed facts and related cards |
| Process, Privacy and Terms | Informational `WebPage` about the publisher | The corresponding page copy |

Careers is currently marked noindex. It stays available as a template. Error pages and the design preview have no publishing graph. Visible FAQs use the existing accordion and do not create a second page entity.

## Extension patterns

- **New service.** Register the localized card in `data/services.ts` and translations. An overview-only card uses `/#service-<key>` and has no guessed URL. For an actual detail page, configure its logical route in `data/service-pages.ts` and use the same route in `createCommercialPageGraph`. This gives all editions the default-language canonical plus `#service`. The localized page keeps its own `#webpage`. A detail route can exist outside the catalog.
- **New information page.** Pass the locale, logical route, title and description to `createInformationalPageGraph` if the publisher is the subject. Otherwise compose a `createWebPageSchema` with the appropriate subject. Add breadcrumbs only when shown on the page.
- **Topics.** Keep stable keys. Supply a name or one label per supported locale. Choose a descriptive type. A `SoftwareSourceCode` entry requires a repository. Use `sameAs` only for an exact identity match. Add the topic to `organizationExpertise`, a service, an article or a project only where supported.
- **Article.** Use actual bylines, cover dimensions and dates. Omit `updatedAt` until a meaningful edit. Set `topics.about` for the subjects and `topics.mentions` for supporting concepts. Mark the visible references heading with `purpose: "references"`. The composer collects unique external HTTP(S) links in list blocks up to the next heading. Ordinary navigation links are excluded. See [article authoring](../articles.md).
- **Project.** The localized case study uses `#case-study`. The delivery uses the default-language case URL plus `#project`. Set `createdByPublisher` only for credited deliveries. Set `verifiedClient` only when the displayed client name and public site identify that organization. Set `deliveryType: "WebSite"` only if the site itself was the delivery. Link confirmed `topics` and `relatedServices` explicitly.
- **Lists.** Supply localized page titles and absolute canonical URLs in rendered order. Items reference `#webpage`. Article and portfolio listings themselves use `#collection`. Keep empty lists and their main-entity references out of the graph.

Use the [typed builders](../../lib/seo/structured-data/index.ts) in a feature composer. Render the result through [JsonLd](../../components/seo/JsonLd.tsx) once in the server view. The graph composer merges equivalent top-level definitions and throws on conflicting definitions of the same ID. The renderer escapes literal less-than characters to keep embedded text inside the JSON script.

## Checks

See the [starter and alternate business verification](structured-data-audit.md) for the latest local evidence and its limits.

Run `pnpm test:unit` for graph fixtures, then `pnpm build` and `pnpm exec next start --hostname localhost --port 3198`. From a second terminal run the full graph check against the production preview.

```sh
SEMANTIC_BASE_URL=http://localhost:3198 SEMANTIC_SKIP_WEBSERVER=1 \
  pnpm exec playwright test --config=playwright.semantic.config.ts tests/semantic/structured-data.spec.ts
```

The check uses the sitemap, raw HTTP responses, canonical URLs, locale and cross-page identity consistency. An optional `SEMANTIC_ROUTES` selection skips full-site reference resolution. Before launch, test representative published pages with the [Schema.org validator](https://validator.schema.org/) and [Google Rich Results Test](https://search.google.com/test/rich-results). Google supports selected features and does not guarantee rich results. See [Google's policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [organization](https://developers.google.com/search/docs/appearance/structured-data/organization), [article](https://developers.google.com/search/docs/appearance/structured-data/article) and [breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) guidance.
