# Cookie consent and analytics foundation

## Overview

This feature provides explicit language preference persistence, a versioned first-party consent store, an enabled multilingual consent panel, and a typed analytics event contract. It is in place before Google Analytics so future providers can be gated by consent without adding tracking behavior to page components. No analytics, advertising, CRM, or visitor profiling integration is active.

## Architecture

- `lib/consent/config.ts` is the central source for cookie names, lifetimes, consent version, categories, providers, interface activation, and analytics activation.
- `lib/consent/storage.ts` reads and validates a versioned consent value, saves updates, accepts or rejects optional categories, and withdraws optional consent. Missing, malformed, or old-version values return no saved decision. The cookie is written only after an explicit choice.
- `i18n/routing.ts` enables next-intl's built-in `NEXT_LOCALE` cookie. Language switching uses the shared next-intl `Link`, which updates the cookie on an explicit locale switch. Locale detection remains off, so route locale always wins over a stored preference. No second language cookie is created.
- `components/site/cookies/cookiesConsent/index.tsx` is the consent client boundary. It reads consent once after hydration, shows a compact non-modal panel when centrally enabled and no saved choice exists (or when explicitly previewed in development), and dispatches no provider events. The footer settings control is rendered only when the interface is enabled.
- `lib/analytics/events.ts` defines event-specific parameters. `lib/analytics/tracking.ts` is intentionally a no-op in all environments in V0; it sends no request and stores or logs nothing. The language switcher demonstrates the typed event call.
- `app/[locale]/layout.tsx` passes only the small set of translated panel strings to the client component. It does not read request cookies, change rendering mode, or wrap the app in client state.

Consent categories are typed centrally. The interface currently exposes Necessary and Functional; Analytics and Marketing should be exposed only when their respective provider integrations become active. Necessary is always enabled. Functional is off by default in consent preferences; a language cookie is nevertheless set after the visitor explicitly selects a language.

## Current cookie inventory

| Cookie name         | Provider   | Category                       | Purpose                                                           | Expiration | Consent requirement                                                                                                               |
| ------------------- | ---------- | ------------------------------ | ----------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_LOCALE`       | next-intl  | Functional preference          | Remember a language explicitly selected in the language switcher. | 1 year     | Set only after an explicit language switch.                                                                                       |
| `cs_cookie_consent` | Co-Scaling | Consent management (necessary) | Store the visitor's versioned consent choice.                     | 180 days   | Written only after a choice; the production panel is enabled by `interfaceEnabled: true`, regardless of active providers.         |

No analytics or marketing cookies are active. No browser storage, external tracking script, or visitor identifier is used. Planned provider cookies are not part of the current inventory.

## Usage guide

### Read and change preferences

```ts
import {
  readConsentPreferences,
  updateConsentPreferences,
  withdrawConsent,
} from "@/lib/consent/storage";

const current = readConsentPreferences(); // null if missing, invalid, or outdated
updateConsentPreferences({ functional: true });
withdrawConsent(); // retain necessary=true and turn all optional categories off
```

These storage functions use `document.cookie`; call them from browser interactions, not Server Components. Consent cookie attributes are `Path=/`, `SameSite=Lax`, and `Secure` in production. The cookie expires after the centralized 180-day lifetime. To change it, edit `cookieConfig.consent.maxAgeSeconds`.

### Preview and activate the panel

Run the development server and visit a localized page with `?cookiePreview=1` (for example `/fr?cookiePreview=1` or `/ar?cookiePreview=1`). The preview is only enabled in development and visibly states that tracking is inactive. The preview can save a consent cookie for interaction testing; clear `cs_cookie_consent` to see the first-visit state again.

The production interface is currently enabled by `interfaceEnabled: true` in `lib/consent/config.ts`. The panel appears after hydration when no saved choice exists; a saved choice keeps it hidden. The persistent Cookie Settings control appears in the footer while the interface is enabled. No provider is activated by turning on the interface alone. Keep `activeProviders` and `activeCategories` aligned with actual integrations.

### Add categories

Add the category to `ConsentCategory`, the centralized category configuration, and all three `messages/cookies/*.json` files. Add a translated description and only expose it through `activeCategories` when there is an actual visitor-facing purpose. Keep it disabled by default unless the visitor's explicit choice or a justified requirement says otherwise. Update consent validation and the README inventory when the category introduces a cookie. Increment the consent version when changing the meaning of a saved choice or activating a provider so old values cannot silently grant new permissions.

### Register and call analytics events

Add an event name and its event-specific parameter object to `AnalyticsEventMap`, then call `trackEvent` at a relevant existing interaction:

```ts
trackEvent("cta_click", {
  location: "homepage_hero",
  action: "request_consultation",
});
```

Use stable business identifiers (such as `seo`) across locales. Do not pass names, email addresses, form contents, or other personal information. Calls currently do nothing.

### Add a future analytics provider

Only after selecting and configuring a provider, enable its category in centralized configuration, increment the consent version, implement consent checks before provider initialization and every transmission, and update the inventory and privacy policy. Keep page components calling `trackEvent`; place provider-specific mapping behind that function. Never initialize tags before the corresponding consent is present. Do not queue pre-consent events.

## SEO and performance considerations

Localized URLs remain the source of truth: `localeDetection: false` means neither `NEXT_LOCALE` nor browser language redirects an explicit URL. Locale links use the centralized pathname mappings, preserving the same logical page and existing canonical/hreflang routing. The feature adds no metadata, robots, sitemap, redirects, or indexing changes.

The locale layout remains a Server Component and includes the consent Client Component on public locale pages while the interface is enabled. The server render and first client render omit the panel; after hydration, the component reads the browser consent cookie and displays the panel only if no choice is stored. In development, `?cookiePreview=1` forces the preview panel to appear. Consent state is read and updated in the browser, so it does not make public pages request-rendered. The panel reserves no page layout space. No comparative Core Web Vitals measurement is included in V0; a production build and browser checks should be run before making performance claims.

## Future integrations

Phase 2 covers Search Console ownership, GA4, consent mode, conversion configuration, and legal review. Phase 3 covers advertising integrations only if needed. Phase 4 covers CRM and personalization evaluation. The checklist below is a roadmap, not authorization to add those systems now.

## TODO checklist

Items are marked complete only after implementation and the relevant verification in this repository.

## Phase 1 — Foundation

- [x] Audit existing cookies and browser storage
- [x] Implement centralized cookie configuration
- [x] Implement consent management
- [x] Implement language preference persistence
- [x] Verify next-intl locale handling
- [x] Implement lightweight consent panel
- [x] Implement cookie preferences interface
- [x] Add development preview
- [x] Implement typed analytics event definitions
- [x] Implement provider-independent tracking function
- [ ] Verify accessibility
- [x] Verify SEO preservation
- [ ] Verify performance preservation

## Phase 2 — Analytics Integration

- [ ] Create Google Search Console property
- [ ] Verify domain ownership through DNS
- [ ] Create Google Analytics 4 property
- [ ] Decide whether Google Tag Manager is necessary
- [ ] Implement Google Consent Mode v2 (Basic)
- [ ] Integrate GA4 with centralized tracking
- [ ] Prevent analytics tags from loading before consent
- [ ] Confirm the interface and provider settings before activating a provider
- [ ] Configure GA4 custom events
- [ ] Configure GA4 custom dimensions
- [ ] Configure lead conversion events
- [ ] Verify tracking using GA4 DebugView
- [ ] Verify consent withdrawal behaviour
- [ ] Update the cookie inventory
- [ ] Update the privacy and cookie policies
- [ ] Verify applicable privacy requirements

## Phase 3 — Marketing Integration

- [ ] Define UTM campaign conventions
- [ ] Integrate Google Ads tracking when needed
- [ ] Integrate LinkedIn Insight Tag when needed
- [ ] Integrate Meta Pixel when needed
- [ ] Implement consent-aware advertising integrations
- [ ] Configure marketing conversion tracking
- [ ] Review privacy and data retention requirements

## Phase 4 — CRM and Personalization

- [ ] Define CRM requirements
- [ ] Evaluate first-party marketing attribution
- [ ] Evaluate custom visitor identifiers
- [ ] Evaluate visitor activity storage
- [ ] Evaluate website personalization
- [ ] Evaluate A/B testing
- [ ] Evaluate visitor engagement and lead scoring
- [ ] Evaluate custom backoffice integration
- [ ] Evaluate AI-powered marketing intelligence
