# Structured data verification

**22 December 2026.** Local checks of the starter and a separate disposable client copy. See the [implementation guide](structured-data.md) for repeatable checks and [readiness backlog](../readiness.md) for launch work.

| Check | Starter | Second business |
| --- | --- | --- |
| Identity | Sample organization on `example.com` | Different name containing an ampersand, domain, contact language, mailbox, profile and logo |
| Published records | Empty article and project catalogs | One article in two languages with distinct slugs, one project in three languages |
| Route coverage | 33 sitemap entries, 11 per language | 38 sitemap entries, 38 matching prerendered graphs |
| Evidence | Local HTTP responses from the production build | Built HTML and sitemap files, examined offline |
| Graph integrity | 49 distinct definitions. All 16 referenced internal IDs resolved. | All internal IDs resolved. Two article editions and three case studies, with a single shared delivery ID. |
| Tests | 33 unit tests passed | Same 33 tests and a temporary offline check using the sitemap graph assertions passed |

## What the checks established

- The production build, strict type check, lint, token rules and translation validation passed. The starter had 866 translation keys in each language. The two builds used the same locked dependency versions and Node 26.13.1. The local dependency tree came from an identical pnpm lockfile. A fresh dependency installation remains a separate release check.
- All 33 starter sitemap URLs returned 200 without redirects on a server bound to `localhost`. Each response contained one JSON-LD graph, one page entity, one main landmark and one H1. The canonical paths, supported language paths and graph URLs agreed. No reference brand appeared in the generated markup.
- The service catalog connected six visible entries. Five overview-only entries had stable identities without invented URLs. The remaining entry resolved to a published detail page. Empty collections omitted the list and its reference.
- Both unknown detail URLs tested returned 404. The noindex Careers sample and the two error responses contained no JSON-LD. Internal links and anchors were checked from the server HTML. Eleven distinct English-prefixed switcher destinations redirected once.
- The alternate business build confirmed a references-list citation on the English article, no invented third translation and separate client, case-study and delivered-work identities. Changing the mailbox exposed hardcoded expectations in contact tests, which now use the site configuration. No fixture content was added to the starter.

## Verification limits

The automated approval for the live Playwright suite and link crawler timed out. Direct HTTP checks, offline HTML assertions and the Playwright unit runner supplied the evidence above. Hydrated interactions and full browser accessibility checks remain open. No page was deployed, submitted for indexing or checked in an external rich-result tool. No email or contact inquiry was sent.
