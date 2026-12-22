# Backend architecture

A deliberately small structure for a showcase website. It borrows one idea from Clean Architecture, **keep business rules away from providers**, without its ceremony. There are no repository interfaces, no dependency injection, no use-case classes and no adapters. Each module has one job, and only a few files know about the database and the email provider.

## Structure

```text
features/contact/
  action/
    contact.actions.ts  Server Action entry point for useActionState                "use server"
    contact.state.ts    Serializable form state and initial value
  services/
    submission.ts       Submission workflow and readContactForm                     server-only
    security.ts         Rate-limit rules and trusted visitor IP                     server-only
    notifications.ts    notifyTeam and buildContactNotification                     server-only
  contact.repository.ts SQL for saving requests and recording notification status   server-only
  contact.types.ts      Contact fields, form values and validated request types
  contact.validation.ts Pure validation, normalization and field limits
  contact.page.tsx      Page copy and translated field errors
  structured-data.ts   ContactPage JSON-LD
templates/emails/
  contact-notification.ts  HTML template for the team notification
lib/db/index.ts         PostgreSQL connection pool + query()  (the only `pg` import)  server-only
lib/db/schema/*.sql     Versioned schema, applied with `pnpm db:schema`
lib/email.ts            sendEmail() through Resend  (the only Resend code)           server-only
lib/rate-limit.ts       rateLimit() with PostgreSQL counters (the only limiter code) server-only
config/env.ts           Typed environment readers with clear errors
utils/email.ts          Email address checks shared by validation and config
utils/ip.ts             Trusted header value → rate-limit address (IPv4, IPv6 /64)
utils/errors.ts         describeError(): log-safe error summaries
```

- **Actions and state.** For a form using React's `useActionState`, the client imports the Server Action and the initial state from `action/`. The action accepts the previous state and `FormData`, delegates to the submission service, and returns the next serializable state.
- **Validation and services.** `contact.validation.ts` owns pure validation and normalization. `services/submission.ts` owns form parsing and the order of operations. `services/security.ts` defines the rate-limit rules and reads the trusted IP header.
- **Persistence and email.** The repository issues parameterized SQL via `query()` from `@/lib/db`. The notification service builds the message, calls `sendEmail()` from `@/lib/email`, and records the outcome through the repository.
- **Server boundary.** Keep `import "server-only"` on modules such as the submission service, repository, and email provider so Next.js can reject accidental client imports. Read configuration through `config/env.ts` when a request needs it.

## Contact request flow

Next.js rejects cross-origin browser requests and bodies over 100 KB before running `submitContactForm` in `action/contact.actions.ts`. The action delegates to `submitContact` in `services/submission.ts`.

1. **Honeypot.** Unless the hidden `website` field arrived as one empty value, return `success` without storing, counting or sending anything.
2. **Parse and validate.** `readContactForm` reads the known fields from `FormData`. `validateContact` normalizes input and returns error codes (`required`, `tooShort`, `tooLong`, `invalid`). Invalid input returns `invalid` with the typed values. The page supplies translations and the form displays the errors after submission.
3. **Rate-limit.** `checkContactRateLimit` counts the submission per visitor IP, per email and site-wide. Over a limit, it returns `rateLimited` with the typed values; nothing is stored.
4. **Store once.** `saveContactRequest` inserts the row (`notification_status = 'pending'`). It returns `null` for an identical request (same email and message) stored within the last hour, and the action then returns `success` without notifying again. If the rate limiter or the insert fails, including when the database is not configured, the action returns `error` with the typed values.
5. **Notify.** `notifyTeam` sends a branded HTML email with a plain-text fallback (`buildContactNotification`, reply-to the visitor) to `CONTACT_EMAIL_TO`, or to `siteConfig.contact.email` if that is not set. Visitor-provided fields are escaped in the HTML template. It records `sent`, or `failed` with the reason. In parallel, `notifyCustomer` sends a localized confirmation with a plain-text fallback to the visitor; failures are logged independently and are not included in the team notification recovery status. Both messages embed the logo as an inline attachment. Neither notification failure changes a stored request’s `success` result.

| Action result | Visitor sees |
| --- | --- |
| `invalid` | Inline translated errors, focus on the first one, values kept, no toast |
| `rateLimited` (not stored) | Warning toast with the contact email, values kept |
| `success` (stored; also honeypot and duplicates) | Success toast, form reset |
| `error` (not stored) | Error toast with the contact email, values kept |

Security details, limits and their trade-offs are in [security: public forms](security.md#public-forms). In short:

- parameterized SQL only;
- line breaks removed and control characters rejected in single-line fields, so no email header injection;
- branded HTML email with a plain-text fallback;
- hashed rate-limit keys;
- secrets read only in server-only modules;
- action responses contain a status, field error codes when applicable, and the visitor's own values when the form needs to restore them.

## Configuration

See [`.env.example`](../.env.example) and `config/env.ts`.

| Variable | Without it |
| --- | --- |
| `DATABASE_URL` (pooled on Neon) | Submissions return `error`; nothing is stored |
| `RESEND_API_KEY` + `CONTACT_EMAIL_FROM` (both or neither; sender on the verified domain) | Requests are stored and marked `failed` ("Email is not configured") |
| `CONTACT_EMAIL_TO` (comma-separated) | Defaults to `siteConfig.contact.email` |
| `DATABASE_URL_UNPOOLED` | Only for `pnpm db:schema` |
| `RATE_LIMIT_SECRET` (at least 32 characters) | Production submissions return `error` (fail closed); development uses a built-in key |
| `TRUSTED_IP_HEADER` | Defaults to `x-real-ip` on Vercel. Elsewhere, per-visitor limits are skipped; the per-email and site-wide limits still apply |

Errors name the variable and the problem, never the value, for example `DATABASE_URL is not set. See .env.example.`

## Database

- `lib/db/index.ts` creates one `pg` pool per server process on first use. `attachDatabasePool` (`@vercel/functions`) releases idle connections on Vercel and does nothing elsewhere. Neon's `sslmode=require` is pinned to `verify-full`.
- Schema changes are SQL files in `lib/db/schema/`, applied in name order over the direct connection. Every statement is idempotent:

  ```bash
  pnpm db:schema
  ```

  Test changes on a temporary Neon branch first (`neon branches create --name <test> --parent production`, apply with its `neon connection-string`, then delete it).
- Schema files:
  - `001`–`002`: contact requests and their notification status;
  - `003`: `dedupe_key` with its partial unique index (duplicate protection);
  - `004`: `rate_limits` (temporary counters, cleaned up on every limiter call).

  **Apply them to a database before deploying code that needs them.** Without `004`, every submission returns `error`.
- Find requests whose team email was not confirmed:

  ```sql
  SELECT id, name, email, created_at, notification_status, notification_error
  FROM contact_submissions WHERE notification_status <> 'sent' ORDER BY created_at;
  ```

## Contact page

`app/[locale]/(marketing)/contact/view.tsx` composes `CSPageHero` and `CSFormSection`: the form card (`CSContactForm`, the only client island) beside `CSDetailList` and `CSFlowSteps`. `contact.page.tsx` maps translations (`ContactPage`, `ContactForm`, `Forms`) into presentation props, including every translated error message. The form is always rendered; missing backend configuration is handled per submission.

## Adding another backend feature

1. Put types in `features/<feature>/<feature>.types.ts` and pure rules and limits in `<feature>.validation.ts`.
2. For persistence, use `<feature>.repository.ts` with parameterized SQL through `query()` from `@/lib/db`. Put schema changes in `lib/db/schema/`.
3. Put the workflow in `services/`. For a public form, check the honeypot, validate, apply the rules from `services/security.ts` through `rateLimit()`, persist, and notify through `sendEmail()` when needed. Log errors with `describeError()`.
4. For a form using `useActionState`, use `action/<feature>.actions.ts` for the Server Action and `action/<feature>.state.ts` for the state type and initial value.

## Tests

`playwright.unit.config.ts` resolves `server-only` to an empty module in the Node unit runner. This lets unit tests import `readContactForm` from `services/submission.ts` and `buildContactNotification` from `services/notifications.ts`. The browser test config skips `tests/unit/`, and Next.js continues to enforce the marker in the application.

```bash
pnpm test:unit      # validation, form parsing, honeypot, notification HTML and text, env readers, IP parsing
pnpm test:contact   # page, translated errors, honeypot; with CONTACT_E2E_SUBMIT=1 (+ CONTACT_E2E_DATABASE_URL for the
                    # security suite) it also stores requests and tests limits and duplicates: isolated database only
```
