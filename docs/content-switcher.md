# CSContentSwitcher

Use `CSContentSwitcher` for a set of related choices, such as product categories or project goals, when each choice updates the same detail area. Use `CSContentSection` for a static content and media composition, and `CSAccordionItem` for standalone disclosures.

```tsx
import { CSContentSwitcher } from "@/components/ui/content-switcher";

<CSContentSwitcher
  label="Delivery options"
  items={[
    { value: "launch", label: "New product", panel: { title: "Plan your first release" } },
    { value: "extend", label: "Existing product", panel: { title: "Plan the next release" } },
  ]}
/>;
```

## Props and slots

| Prop | Purpose and default |
| --- | --- |
| `label` | Localized accessible name of the tab list. Required. |
| `items` | Choices with unique, stable `value` strings. Each choice takes a `label` and `panel`. An empty array renders nothing. |
| `heading`, `intro` | Optional React nodes above the cards and panel. The caller owns the heading level and section landmark. |
| `defaultValue` | Initial selection for an uncontrolled switcher. The first item is the fallback for an omitted or unknown value. |
| `value`, `onValueChange` | Controlled selection. Pass both from a Client Component. The callback also works with uncontrolled selection. |
| `direction` | `navigationStart` by default. Use `navigationEnd` to move the desktop cards to the logical inline end. |
| `ratio` | Navigation-to-panel column ratio. `5:6` by default, with `1:1` and `6:5` available. |
| `autoPlay` | Omit for manual selection. To enable rotation, pass localized `playLabel` and `pauseLabel`, an optional `interval` in milliseconds (default `6000`) and optional `showProgress` (default `false`). |
| `className` | Optional classes on the outer wrapper. |

Items accept `description`, `tags`, a decorative `icon`, and `details` as supplemental content. `title` can customize the visible item label. Pass `title: null` to use `label` as visually hidden text. Use phrasing content in `title` and `details`, since the entire card is a button. The button's accessible name includes the visible title and supporting text.

Panels accept `media`, `eyebrow`, `title`, `description`, `children` for rich content, `links` as `{ href, label }` pairs, and `actions`. `headingAs` defaults to `h3`. `tone` defaults to `canvas` and also supports `surface`. `panel.className` applies to the bordered panel. The reserved 16:10 media frame supports images, video and custom content. Use a responsive `sizes` value and normal lazy loading for image media. For panels that differ greatly in height, use a shared minimum height via `panel.className` to steady the surrounding layout.

```tsx
import Image from "next/image";
import { CSArrow, CSButton, CSHeading, CSText } from "@/components/ui";
import { CSContentSwitcher } from "@/components/ui/content-switcher";

<CSContentSwitcher
  label={copy.optionsLabel}
  heading={<CSHeading as="h2">{copy.title}</CSHeading>}
  intro={<CSText tone="muted">{copy.intro}</CSText>}
  direction="navigationEnd"
  ratio="1:1"
  items={options.map((option) => ({
    value: option.id,
    label: option.label,
    tags: option.tags,
    panel: {
      media: <Image src={option.image} alt={option.alt} fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />,
      eyebrow: option.category,
      title: option.title,
      description: option.description,
      links: option.relatedLinks,
      actions: <CSButton href={option.href} iconRight={<CSArrow />}>{option.action}</CSButton>,
    },
  }))}
/>;
```

## Rendering and accessibility

At `md` and above, the cards stack beside the detail area, and Up and Down move focus. Smaller viewports use a swipeable rail above the same panel. Left and Right follow the reading direction. Home and End move focus to the first and last cards. Enter and Space select the focused card. Tab moves into the visible panel and its links or actions. The cards follow the page's inherited `dir` and accept localized content from the caller.

The initial HTML includes every panel's text and links, with inactive panels hidden from the accessibility tree and tab order. Supply React nodes from Server Components for static headings, media and rich content. Only the selection controls and panel visibility hydrate in the switcher's client boundary. The dedicated import keeps that boundary out of routes that use other shared primitives. Media with its own JavaScript, network loading or playback should handle its own lifecycle.

Opt-in rotation pauses while the pointer is over the switcher and stops when focus enters the tabs or panel. The user can restart it via the rotation control. Rotation and transition effects honor reduced motion.

The switcher uses Co-Scaling's `Stack`, `Group`, `CSBadge`, `CSEyebrow`, `CSHeading`, `CSText`, `CSLink`, `CSButton` and `CSArrow`. Run the project in development and open `/design-system#content-switcher` to see the English example and a controlled Arabic example with dark theme and optional rotation.
