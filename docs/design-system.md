# Co-Scaling design system

This project uses Tailwind CSS v4. `styles/tokens.css` is the single source of truth for palette primitives, light and dark semantic tokens, logo colors, radius, spacing, elevation, motion, and layout. `app/globals.css` imports Tailwind and the tokens, removes Tailwind's default color/radius/shadow scales, declares semantic theme mappings, and defines the project type scale.

## Foundations

Use semantic classes such as `bg-canvas`, `bg-surface`, `bg-brand`, `text-fg`, `text-fg-muted`, `text-link`, `border-line`, `rounded-card`, and `shadow-focus`. Cards can pair `bg-surface` with `border-line` for clear separation from the canvas without shadows. Use `text-accent-fg` for orange text and `text-fg-inverse-muted` for secondary text on inverse surfaces; the ordinary accent and muted foreground tokens are not intended for those text/background pairings. These text tokens adapt in dark themed subtrees. A subtree can use `<CSSection tone="inverse">` to set `data-theme="dark"`; inside it, write the ordinary semantic classes (`bg-canvas`, `text-fg`, `bg-surface`…) and they resolve to the dark pair. This works because `app/globals.css` declares the theme with `@theme inline`, so utilities read the `--cs-*` tokens where they are used instead of once at `:root`. The root layout loads Inter and Cairo with `next/font`. Arabic and RTL content uses Cairo when available at first paint, with a system fallback on slower connections to avoid shifting the page.

Menu interactions use the `--cs-delay-menu` and `--cs-delay-menu-close` motion tokens for brief open and close responses. The matching millisecond values are exported from `lib/design-tokens.ts`; keep interactions consistent with these tokens and the shared duration and easing tokens. Menus wait `--cs-delay-menu` (100ms) before opening on hover and `--cs-delay-menu-close` (280ms) before closing, which forgives diagonal pointer movement. Do not add CSS `transition-delay` on top of these JS delays. Floating menus use `.cs-popover` (fade and lift in) with `shadow-elevation-2` as functional elevation, and `.cs-hover-bridge` to cover the gap between a trigger and its panel.

Use the SVG icons `CSChevron`, `CSArrow` (mirrors under RTL), `CSCheck`, and `CSMenuIcon` from `@/components/ui` instead of text glyphs such as `⌄`, `→`, or `☰`, which sit on the text baseline and misalign. Language flags are static assets in `public/flags/` rendered with `.cs-flag`.

Available type sizes are `hero`, `display-lg`, `display-md`, `h1` through `h4`, `body-lg`, `body`, `body-sm`, and `label-lg` through `label-sm`. Use `.type-hero`, `.type-display-md`, and `.type-h1` for responsive heading scale-down.

## Components

Search the existing primitives and site compositions before creating a component. Use the registry to choose an existing layout or interaction, and carry any shared behavior back into its owning component.

| Component | Use | Import | Rendering |
| --- | --- | --- | --- |
| [Layout primitives](../components/ui/layout/README.md) | Responsive spacing, wrapping and column layout | `@/components/ui/layout` | Server and client |
| `CSContentSection` | Section header with optional media, aside and body | `@/components/site/ContentSection` | Server and client |
| `CSAccordionItem` | Native expandable item such as an FAQ answer | `@/components/ui` | Server and client |
| [CSContentSwitcher](content-switcher.md) | Selectable cards with one shared media and detail area | `@/components/ui/content-switcher` | Server content with hydrated controls |
| [CSContentMedia](content-layouts.md#cscontentmedia) | Responsive split for rich copy and media | `@/components/ui/content-layouts` | Server and client |
| [CSStickyContent](content-layouts.md#csstickycontent) | Sticky pane and document-flow content | `@/components/ui/content-layouts` | Server and client |
| [Grid tracks](../components/ui/layout/README.md#bento-layouts-with-grid-tracks) | Bento layouts with responsive row and column spans | `@/components/ui/layout` | Server and client |
| [CSContentTimeline](content-layouts.md#cscontenttimeline) | Ordered milestones with horizontal or vertical connectors | `@/components/ui/content-timeline` | Server and client |

Transient notifications use the shared toast system; see [toasts](toasts.md).
App Router fallbacks reuse the shared localized loader in `components/ui/loader/Loader.tsx`; see [loading states](loading-states.md).

Import primitives from `@/components/ui`. They are server-component friendly by default; controlled interactive components accept callbacks without storing state.

```tsx
<CSButton>Continue</CSButton>
<CSButton variant="secondary" size="sm">Save draft</CSButton>
<CSButton href="/account" iconRight={<span aria-hidden="true">›</span>}>Open account</CSButton>
```

`CSButton` supports `primary`, `secondary`, `inverted`, `outlined`, and `ghost` variants; `sm`, `md`, and `lg` sizes; optional icons, full width, loading and disabled states, links, and typed semantic color overrides. External URLs open safely in a new tab. `bgColor` and `color` accept only `ColorToken` values from `lib/design-tokens.ts`.

`Container` supports `sm`, `md`, `lg`, and `xl` maximum widths. The default is `md`, which preserves the existing 1280px maximum width.

`Container` supports `xs`, `sm`, and `md` widths. The default is `md`, which preserves the existing 1280px maximum width; choose narrower sizes with `<Container size="xs">` or `<Container size="sm">`.

`CSCallout` renders a short remark with an orange accent rule on the inline-start side. `CSCheckList` renders a list of items preceded by blue check marks (`sm` for dense lists in cards and columns, `md` for standalone lists).

`CSField` connects labels, hints, and errors to its single form control (see [forms](forms.md) for validation, Server Actions, `CSSubmitButton` and `CSHoneypot`). Set `required` on `CSField`; it forwards the native `required` state to the control and shows the required indicator. `CSChip` uses `aria-pressed`; pass `selected` and `onPressedChange` for controlled selection. `CSLogo` supports symbol and lockup arrangements, four tokenized versions, and optional reduced-motion-aware morphing.

```tsx
<CSField id="email" label="Email" required>
  <CSInput type="email" />
</CSField>
```

## Direction and accessibility

Use `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, and `text-start` for direction-sensitive layout. Use semantic headings, visible focus, label associations, and reduced-motion behavior. Keep text/background contrast at least 4.5:1 for normal text and 3:1 for large text. For example, use `text-fg` on `bg-brand-subtle` and `text-fg-muted` on `bg-canvas` or `bg-surface`; avoid `text-brand` on `bg-brand-subtle` and `text-fg-subtle` on light surfaces for small text. Blue is reserved for primary actions and emphasis; orange stays a small accent. Cards and sections have no shadows.

## Preview and checks

Visit `/design-system` for token, component, dark subtree, and Arabic RTL samples. The route is excluded from indexing. Run `npm run lint:tokens`, `npx tsc --noEmit`, and `npm run build` when verifying changes.
