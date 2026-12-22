# Security baseline

A lightweight, static-compatible baseline for showcase websites. It covers the current attack surface only: public pages and one public form (contact), no accounts, no uploads, no third-party scripts. Authentication, authorization, CAPTCHA, upload security and WAF setup are out of scope until those features exist.

## HTTP headers

Defined in [`config/security-headers.ts`](../config/security-headers.ts) and applied to every response through `headers()` in `next.config.ts`. Response headers do not change how pages render: the build route table stays the same (`○` static, `◐` partial prerender).

| Header | Value | Why |
| --- | --- | --- |
| `Content-Security-Policy` | See below | Restricts what the page may load, embed, or submit to. |
| `X-Frame-Options` | `DENY` | Clickjacking protection for browsers without `frame-ancestors`. |
| `X-Content-Type-Options` | `nosniff` | Stops MIME sniffing of scripts and styles. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Sends only the origin to other sites; keeps full URLs internal. |
| `Permissions-Policy` | camera, microphone, geolocation, payment, USB, sensors, autoplay, display capture, Topics all `()` | Denies browser features the site never uses. |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates the window from cross-origin popups and openers. |
| `Strict-Transport-Security` | `max-age=31536000` | Forces HTTPS for a year. Ignored over plain HTTP, so local runs are unaffected. |

`X-Powered-By` is disabled with `poweredByHeader: false`.

### Content Security Policy

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self';
object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

Development adds `'unsafe-eval'` to `script-src` for React's error stack reconstruction.

**Why no nonces or hashes.** A nonce-based CSP requires every page to be dynamically rendered and is incompatible with Partial Prerendering, which this project enables through `cacheComponents`. Next.js also streams the RSC payload as page-specific inline `<script>` tags, so a static header cannot list their hashes. `'unsafe-inline'` is therefore kept for scripts and styles.

**What the policy still guarantees.** No script, style, font, image, or connection from another origin; no plugins (`object-src 'none'`); no iframes in or out (`frame-src`, `frame-ancestors`); no `<base>` hijacking; forms can only submit to this site. The remaining inline-script risk is mitigated by never rendering untrusted HTML: JSON-LD is serialized with `<` escaped (`components/seo/JsonLd.tsx`, `features/faq/faq.structured-data.ts`) and no component uses `dangerouslySetInnerHTML` with content data.

**Adding a third-party service** (analytics, embeds, a form provider, a remote image host): add only its exact origin to the narrowest matching directive, load scripts with `next/script` after consent where applicable, and record the service and reason in this file. Revisit a stricter CSP if the site ever renders user-generated content.

### Strengthening HSTS

`includeSubDomains` is intentionally omitted until every `co-scaling.com` subdomain is confirmed to serve HTTPS. After that, use `max-age=63072000; includeSubDomains`, and submit to the preload list only as a deliberate, hard-to-reverse decision. If the hosting platform already sends HSTS, keep a single source of truth.

## External links

New-tab links must carry `rel="noopener noreferrer"`. `CSButton` adds it automatically for `http(s)` hrefs; set it explicitly on `CSLink` or raw anchors with `target="_blank"`. `pnpm test:security` fails on any `target="_blank"` link without `noopener` or `noreferrer`.

## Environment variables

- The database, email provider, and rate limiter read `DATABASE_URL`, `RESEND_API_KEY`, and `RATE_LIMIT_SECRET` respectively through `config/env.ts` at request time. Configuration errors omit secret values. See [`.env.example`](../.env.example) and [backend architecture](backend-architecture.md).
- The public contact form's protections are described in [Public forms](#public-forms).
- Database connections verify TLS certificates (`sslmode` pinned to `verify-full` in `lib/db/index.ts`).
- Only variables prefixed with `NEXT_PUBLIC_` are inlined into client bundles. Never give a secret that prefix.
- Read secrets only in server-only modules (add `import "server-only"`), never in files with `"use client"` or in their imports.
- `.env*` files are git-ignored. Configure production values in the hosting platform, not in the repository.

## Public forms

The contact form is the only public write path. Its Server Action in `features/contact/action/contact.actions.ts` is a public POST endpoint that scripts can call without the page, so every protection runs on the server. The action calls `features/contact/services/submission.ts`.

Next.js checks the origin and body size first. The submission service runs the remaining checks in order.

| Step | Where | Rejected requests |
| --- | --- | --- |
| 1. Cross-origin check | Next.js, built in | A browser request whose `Origin` differs from the host (`x-forwarded-host` or `host`) gets a 500 before any action code runs. |
| 2. Body size | `serverActions.bodySizeLimit: "100kb"` in `next.config.ts` | Larger bodies get a 413 before parsing. The largest legitimate request is under 50 KB. |
| 3. Honeypot | `isHoneypotTripped` in `utils/honeypot.ts` | Reported as success, so bots learn nothing. Nothing stored, counted or sent. |
| 4. Validation | `validateContact` in `contact.validation.ts` | `invalid` with field errors. Nothing stored or counted. |
| 5. Rate limits | `services/security.ts` calls `rateLimit()` from `lib/rate-limit.ts` | `rateLimited`. Counted, nothing stored or sent. |
| 6. Duplicates | `saveContactRequest` in `contact.repository.ts` | Reported as success. Nothing stored or sent again. |
| 7. Store, then notify | `contact.repository.ts` and `services/notifications.ts` | |

### Honeypot

`CSHoneypot` renders a `website` text field that is hidden from sight, the tab order and assistive technology. It opts out of autofill (`autocomplete="off"`) and of password managers (`data-1p-ignore`, `data-lpignore`, `data-bwignore`, `data-form-type="other"`), which could otherwise fill it and silently drop a real message. The server accepts only what the form sends: exactly one empty text value. Filled values (even spaces), repeated fields, files, or a missing field (a script posting without the form) are all dropped.

### Validation and normalization

`validateContact` runs on the server after the honeypot check. It applies these rules.

- normalizes to Unicode NFC and trims every field;
- removes bidirectional control characters and collapses whitespace and line breaks in the name and company;
- rejects other control characters in the name, company and email;
- lowercases the email;
- keeps line breaks in the message as `\n` and drops its other control characters (PostgreSQL rejects NUL bytes);
- counts length in characters, as PostgreSQL's `char_length` does, so emoji count once. The database `CHECK` constraints mirror `contactLimits`.

HTML, quotes and SQL-like text are valid input and are stored unchanged. They are safe for three reasons:

- every query is parameterized (`query(text, params)`; nothing is interpolated into SQL);
- the team email includes an HTML template and a plain-text fallback; visitor-provided values are HTML-escaped before rendering;
- React escapes the values echoed back into the form.

### Rate limiting

`lib/rate-limit.ts` is the only rate-limiting code. Features pass rules (`name`, `subject`, `limit`, `windowSeconds`) to `rateLimit()` and get back `allowed` or `retryAfterSeconds`, without seeing the storage. The counters live in PostgreSQL (`rate_limits`, `lib/db/schema/004_rate_limits.sql`), which every Vercel instance and self-hosted process shares; in-memory counters would not be. A single atomic `INSERT … ON CONFLICT DO UPDATE` counts every rule, so concurrent requests cannot slip past a limit. Moving the counters to another store only changes this file.

| Rule (`contactRateLimits`) | Limit | Counts |
| --- | --- | --- |
| `perVisitor` | 5 per 10 minutes | One IP address, or one IPv6 /64 network. Skipped without a trusted IP header. |
| `perEmail` | 3 per hour | One sender email, from any address. |
| `siteWide` | 30 per hour | All submissions. Caps team email and email-provider quota during a distributed flood. |

- **Privacy.** Subjects are HMAC-SHA-256 hashed with `RATE_LIMIT_SECRET`. The table holds `contact-ip:<hash>`, never a raw IP address or email.
- **Trusted IP only.** The visitor IP is read only from the header named by `TRUSTED_IP_HEADER`, or from `x-real-ip` on Vercel, which Vercel sets itself. The value must parse as an IP address. Arbitrary `X-Forwarded-For` values are never trusted.
- **Fixed windows.** Every attempt counts, including blocked attempts and duplicates, so hammering keeps a client blocked.
- **Expiry and cleanup.** A counter resets once its window has passed. Every call also deletes expired rows, so the table only holds live windows (at most a few rows per recent visitor). Manual cleanup: `DELETE FROM rate_limits WHERE expires_at <= now();`.
- **Fails closed.** If the counters cannot be reached, the submission returns `error` and nothing is stored. The visitor keeps their input and sees the contact email.

### Duplicate submissions

`saveContactRequest` stores a `dedupe_key` (SHA-256 of the email and the message, ignoring case and spacing) under a partial unique index. `INSERT … ON CONFLICT DO NOTHING` lets exactly one of several identical or simultaneous requests be stored. The others return success without a second row or email. Keys older than one hour are cleared, so the same message can be sent again later. This works with no client token and no transaction.

### Responses, logs and email

- **Responses.** The action returns a status, field error codes for invalid input, and the visitor's own values when the form needs to restore them. Unexpected framework errors reach the browser as a generic message plus a digest.
- **Logs.** Errors are logged through `describeError()` (`utils/errors.ts`): name, code and message only. `pg`'s `detail`, which repeats the failing row, is dropped, as are request objects. Logs never contain visitor data or credentials.
- **Team email.** It has a branded HTML version with escaped visitor fields and a plain-text fallback. The name reaches the subject only after line breaks and control characters are removed, and the visitor's address goes in `reply_to`, never in `from`.

### Feedback

| Outcome | Visitor sees (en / fr / ar) |
| --- | --- |
| `invalid` | Inline field errors, values kept |
| `rateLimited` | Warning toast "Please wait before sending another message", with the contact email; values kept |
| `error` | Error toast with the contact email, values kept |
| `success` (also honeypot and duplicates) | Success toast, form reset |

### Configuration

| Variable | Purpose |
| --- | --- |
| `RATE_LIMIT_SECRET` | Required in production, at least 32 characters (`openssl rand -base64 32`). Without it, submissions fail closed. Rotating it resets all counters. |
| `TRUSTED_IP_HEADER` | Unset on Vercel. Behind nginx: `proxy_set_header X-Real-IP $remote_addr;` plus `TRUSTED_IP_HEADER=x-real-ip`. Name only a header your proxy overwrites. |

Self-hosting on several instances: also set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` everywhere (Next.js requirement). If the proxy forwards its own host instead of the public one, add the public host to `serverActions.allowedOrigins`.

### Limitations

- **No trusted IP header:** only the per-email and site-wide limits apply. Rotating email addresses is then capped only by the site-wide limit.
- **Site-wide limit:** a deliberate flood can block legitimate visitors for up to an hour. They still see the direct email address. This protects the inbox and the email quota.
- **Shared IP addresses:** offices and mobile carriers behind one address share the per-visitor allowance (5 per 10 minutes).
- **Fixed windows:** up to twice a limit can pass across a window boundary.
- **Honeypot:** it stops naive bots only. Determined, distributed spam needs CAPTCHA or a WAF, which are deliberately out of scope.
- **Oversized requests:** they end in the generic error screen rather than a toast. Legitimate visitors cannot send one, because the form checks lengths first.
- **Notifications:** there is no automatic retry. Find unsent ones with the recovery query in the [backend architecture](backend-architecture.md#database).

## Production information disclosure

- Production server errors reach the browser as a generic message plus a digest; the error UI never renders `error.message`.
- Browser source maps are not emitted (`productionBrowserSourceMaps` stays at its `false` default).
- `X-Powered-By` is disabled.

## Dependencies and supply chain

- `pnpm audit:deps` fails on high or critical advisories. Run it before releases and when dependencies change.
- `pnpm-workspace.yaml` controls which packages may run install scripts (`allowBuilds`) and which packages are exempt from pnpm's minimum release age check. Keep both lists short and reviewed.
- Keep one package manager and one lockfile (`pnpm-lock.yaml`).

## Verification

| Command | Checks |
| --- | --- |
| `pnpm test:security` | Headers on every sitemap page, CSP directives, no `X-Powered-By`, safe `target="_blank"` links, and no CSP violations in the browser console. Run against production with `SEMANTIC_BASE_URL=<origin> SEMANTIC_SKIP_WEBSERVER=1`. |
| `pnpm audit:deps` | Known vulnerabilities in installed dependencies. |
| `pnpm test:unit` | Honeypot cases, normalization, HTML/SQL-like input, IP parsing, log-safe errors, security configuration. |
| `pnpm test:contact` | Form behavior. With `CONTACT_E2E_SUBMIT=1` and `CONTACT_E2E_DATABASE_URL` (isolated database only) it also covers rate limits and expiry, hashed counters, concurrent duplicates, malicious input, and honeypot, invalid, cross-origin and oversized requests writing nothing. See the header of `tests/contact/contact-security.spec.ts`. |
| `pnpm build` | The route table should keep the same `○` / `◐` markers after security changes. |
