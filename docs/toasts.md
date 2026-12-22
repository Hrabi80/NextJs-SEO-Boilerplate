# Toasts

Lightweight, dependency-free notifications in `components/ui/toast/`. A module-level store read with
`useSyncExternalStore` holds the list. Callers only push, so they never re-render. Mount one
`CSToaster` in each route subtree that can create toasts; this keeps its interactive renderer out of
unrelated routes. It is mounted in the contact route and design-system layout.

The system knows nothing about translations or business logic: **callers pass already-localized text**.

## Usage

```tsx
"use client";
import { useToast } from "@/components/ui/toast";

const toast = useToast();
const t = useTranslations("ContactForm"); // or strings passed down from a Server Component

toast.success({ title: t("sentTitle"), description: t("sentDescription") });
toast.error({ title: t("failedTitle") });
toast.warning({ title: t("slowTitle"), duration: 10_000 });
const id = toast.info({ title: t("draftSaved") });
toast.dismiss(id);
```

`toast` is also exported directly (`import { toast } from "@/components/ui/toast"`) for event handlers outside components. Call it from client code only: effects, event handlers, or after a Server Action result.

| Option | Type | Default |
| --- | --- | --- |
| `title` | `string` | required |
| `description` | `string` | none |
| `duration` | milliseconds, `Infinity` to keep | success/info 5000, warning 7000, **error `Infinity`** |

## Behavior

- **Variants:** `success` (circle check, brand blue), `error` (alert circle, danger), `warning` (triangle, accent), `info` (i circle, muted). Icons differ in shape, so color is never the only signal. No new color tokens were added.
- **Placement:** fixed to the physical bottom-right corner, also on Arabic (RTL) pages, as specified. Toast content still follows the document direction. Below 48rem, toasts span the bottom edge. The positioning lives in `.cs-toaster` in `app/globals.css`, because physical-direction utilities are not allowed in components.
- **Stacking:** at most 3 active (`MAX_VISIBLE_TOASTS`). A new toast retires the oldest active toast. Up to 3 more can be animating out. When that limit is reached, the oldest already-exiting toast is removed to make room for the new exit.
- **Dismissal:** the close button (`"<close label>: <title>"`) or Escape while focus is inside the toast. Timers pause while the stack is hovered or focused and resume with the remaining time (WCAG 2.2.1). Errors stay until closed unless a `duration` is given.
- **Cookie banner:** while toasts are visible, the toaster follows the banner's mount, unmount and size changes. It checks horizontal overlap on viewport resize and lifts the stack when their rectangles overlap horizontally. The banner sits at the bottom left on desktop RTL, so wide RTL layouts leave the stack in place.
- **Screen readers:** two permanent visually hidden live regions announce new toasts, polite (`role="status"`) for success, info and warning, and assertive (`role="alert"`) for errors. The visible list is a labeled `<ol>` and is not itself live, so nothing is read twice.
- **Motion and layout:** CSS-only enter and exit animations (`--cs-duration-fast`), shortened by the global reduced-motion rule. Fixed positioning means no layout shift and no blocking overlay.
- **Rendering:** the server renders only the empty container and live regions. Pages stay static.

## Toasts and forms

Toasts complement inline validation; they do not replace it. Field errors stay next to their fields (`CSField`, see [forms](forms.md)). Use toasts for the overall outcome, such as "Message sent" or "We couldn't send your message", not for individual field errors.

## Tests

```bash
pnpm test:unit     # store: default durations, bounded stack, dismiss/remove, subscriptions
pnpm test:toasts   # on /design-system: content, announcements, timers, pause, Escape, stacking,
                   # bottom-right in LTR and RTL, mobile, cookie banner, no layout shift, axe, reduced motion
```

## Limitations

- One global stack per page; there are no named or positioned toasters.
- No action buttons inside toasts (for example "Undo"). Add them only with a focus-management design.
- Timers keep running while the browser tab is hidden.
