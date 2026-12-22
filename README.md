# StaticContentWebsite

A multilingual **Next.js 16** boilerplate for business, marketing, and content websites. It ships with SEO foundations (metadata, hreflang, sitemap, JSON-LD graphs), RTL-ready design tokens, reusable UI sections, automated Playwright checks, and an optional PostgreSQL + Resend contact backend.

> **Sample state:** This starter includes English, French, and Arabic (`en`, `fr`, `ar`) with placeholder agency copy (`Example Studio` / `example.com`) and empty `articles` and `portfolio` catalogs. Review [docs/readiness.md](docs/readiness.md) before publishing a real site.

## Tech Stack

- **Framework:** Next.js 16 (App Router, `cacheComponents`, `partialPrefetching`), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4 + semantic CSS tokens (`styles/tokens.css`, `app/globals.css`)
- **i18n:** `next-intl` v4 with localized URLs, `as-needed` prefixing, and RTL support (Arabic)
- **SEO:** Canonical URLs, `hreflang` alternates, dynamic `sitemap.ts`, `robots.ts`, `schema-dts` JSON-LD graphs
- **Contact backend (optional):** Server Actions + PostgreSQL/Neon (`pg`) + Resend REST API + hashed rate limiting
- **Testing & QA:** Playwright (unit, semantic, structured data, a11y via axe-core, layout, security, forms, links, Lighthouse)
- **Formatting & lint:** ESLint, `oxfmt`, custom design-token and i18n checks

## Quick Start

Requires **Node.js** and **pnpm** (note: remove `package-lock.json` if you standardize on `pnpm`).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open:
- `http://localhost:3000` — sample site (`en` unprefixed, `/fr`, `/ar`)
- `http://localhost:3000/design-system` — component, token, layout, and RTL preview

No `.env.local` is required to build or render pages. Copy `.env.example` to `.env.local` only when enabling database storage or email notifications for the contact form.

## Project Structure

```text
app/
  [locale]/              # Localized routes ((marketing)/, layout, error, not-found)
  (dev)/design-system/   # Component & token gallery (noindex)
  globals.css            # Tailwind v4 & token mappings
  robots.ts              # Robots policy
  sitemap.ts             # Localized sitemap with hreflang alternates
components/
  heros/                 # Centered, split, and default hero sections
  seo/                   # JsonLd renderer
  site/                  # Navbar, footer, cards, listings, FAQ, forms, cookie consent
  ui/                    # Reusable primitives, layout helpers (Container/Grid/Stack), toast
config/
  site.ts                # Public site facts (name, URL, contact, socials)
  env.ts                 # Lazy server environment validation
  security-headers.ts    # Static-compatible CSP and HTTP security headers
data/                    # Typed content registries (services, articles, projects, FAQ)
features/                # Feature logic: content mapping, JSON-LD graphs, contact flow
hooks/                   # Shared client hooks
i18n/                    # Routing, localized pathnames, request loader, JSON namespaces
lib/                     # Utilities: locales, SEO, db, email, rate-limit, consent, tokens
scripts/                 # check-design-tokens, check-i18n, db-apply-schema
styles/tokens.css        # Semantic design tokens (source of truth)
templates/emails/        # HTML & plain-text contact email templates
tests/                   # Playwright unit, E2E, a11y, SEO, security, link & perf checks
types/                   # Shared domain types
utils/                   # Pure helpers (email, formatting, honeypot, IP, errors)
docs/                    # Architecture, SEO, i18n, security, and readiness guides
```

## Adapting for a New Client

| What to change | Where to edit |
| --- | --- |
| Site name, URL, contact, socials | `config/site.ts` (replaces `[[siteName]]` across translations) |
| Brand colors, radius, typography | `styles/tokens.css`, `app/globals.css`, `lib/design-tokens.ts`, `lib/fonts.ts` |
| Logos, icons, social image | `components/ui/primitives/logo.tsx`, `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`, `public/` |
| Locales & translated URL slugs | `i18n/routing.ts`, `lib/locales.ts`, `i18n/translations/` |
| Adding a translation namespace | `i18n/translations/<ns>/<locale>.json`, `i18n/request.ts`, `i18n/types.d.ts` |
| Services, articles, portfolio, FAQ | `data/services.ts`, `data/service-pages.ts`, `data/articles/`, `data/projects.ts`, `data/faq.ts` |
| Published sitemap URLs | `app/sitemap.ts` |
| Security headers & CSP | `config/security-headers.ts` |
| Cookie consent & analytics | `lib/consent/config.ts`, `lib/analytics/` |
| Contact DB schema & email | `lib/db/schema/`, `templates/emails/`, `lib/email.ts` |

## Commands

### Development & checks

```sh
pnpm dev                  # Start dev server on localhost
pnpm build                # Production build
pnpm start                # Start production server
pnpm lint                 # ESLint + design-token check
pnpm lint:tokens          # Check raw colors, arbitrary styles & physical LTR/RTL classes
pnpm check:translations   # Validate locale keys, types, empties & ICU arguments
pnpm fmt                  # Format with oxfmt
pnpm fmt:check            # Check formatting
pnpm exec next typegen && pnpm exec tsc --noEmit   # Typecheck
```

### Tests

```sh
pnpm test:unit            # Server-side unit tests (no browser required)
pnpm test:semantic        # HTML semantics & JSON-LD graph checks
pnpm test:a11y            # Accessibility checks (axe-core)
pnpm test:layout          # Layout & responsive checks
pnpm test:security        # Security header checks
pnpm test:articles        # Article catalog & 404 behavior
pnpm test:forms           # Form behavior checks
pnpm test:contact         # Contact form & security checks
pnpm test:toasts          # Toast notification checks
pnpm check:links          # Broken link & redirect checker
pnpm test:performance     # Lighthouse checks
```

When running rendered Playwright suites against an already running production server:

```sh
export SEMANTIC_BASE_URL=http://localhost:3198
export SEMANTIC_SKIP_WEBSERVER=1
pnpm test:semantic
```

### Database (optional)

```sh
pnpm db:schema            # Apply idempotent SQL files in lib/db/schema/
```

## Environment Variables

All environment variables are read lazily at request time via `config/env.ts` — builds never require them. See [.env.example](.env.example) for details.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | For contact storage | Pooled PostgreSQL / Neon connection string |
| `DATABASE_URL_UNPOOLED` | For `pnpm db:schema` | Direct PostgreSQL connection string |
| `RESEND_API_KEY` | Optional (pair) | Resend API key (`re_...`) for email notifications |
| `CONTACT_EMAIL_FROM` | Optional (pair) | Verified sender (`Name <address@domain>`) |
| `CONTACT_EMAIL_TO` | Optional | Comma-separated recipients (defaults to `siteConfig.contact.email`) |
| `RATE_LIMIT_SECRET` | Production (32+ chars) | Secret used to hash rate-limit identifiers |
| `TRUSTED_IP_HEADER` | Behind proxy | Trusted proxy IP header (auto `x-real-ip` on Vercel) |

## AI Agent Guide

This repo is configured for AI coding agents via [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), and the canonical rules in [.agents/AGENTS.md](.agents/AGENTS.md).

Key conventions when modifying this codebase:
- **Server Components by default**; keep `"use client"` on the smallest interactive leaf.
- **Route files (`page.tsx`)** handle params validation, `generateStaticParams`, and `generateMetadata`. Compose UI in `view.tsx`, put mapping/JSON-LD in `features/<feature>/`, shared records in `data/`, and types in `types/`.
- **Reuse existing UI primitives** (`components/ui`, `components/heros`, `components/site`); keep page-specific copy and translation keys out of primitives.
- **Use logical CSS properties only** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) and semantic tokens — enforced by `pnpm lint:tokens`.
- **Keep Next.js 16 conventions** (check `node_modules/next/dist/docs/` before version-sensitive changes).
- **Register new i18n namespaces** in both `i18n/request.ts` and `i18n/types.d.ts`, then run `pnpm check:translations`.
- **Never commit secrets or fake client claims**; validate untrusted form input server-side and keep PII out of logs and analytics.

## Documentation

- [Project brief template](docs/project-brief.md)
- [Launch readiness backlog](docs/readiness.md)
- [Design system](docs/design-system.md)
- [Articles](docs/articles.md) & [article guidelines](docs/ARTICLE_GUIDELINES.md)
- [SEO metadata](docs/SEO/metadata.md) & [structured data](docs/SEO/structured-data.md)
- [Forms](docs/forms.md), [backend architecture](docs/backend-architecture.md) & [security](docs/security.md)
- [Multilingual routing](docs/multilingual-url-routing.md) & [translation validation](docs/translation-validation.md)
