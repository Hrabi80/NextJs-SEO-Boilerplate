# Content layouts

The three compositions on this page render in Server Components and work in Client Components. They accept localized content and inherit the page direction and semantic color tokens. The enclosing page section owns its landmarks, spacing and indexing. To see all the layouts together, run the project in development and open `/design-system#content-media`.

## CSContentMedia

Use it for a media-and-copy split inside a section, card or editorial layout. Use `CSContentSection` when you need a full page section with its own container, section heading, actions and optional aside.

```tsx
import { CSContentMedia } from "@/components/ui/content-layouts";

<CSContentMedia media={media} title={title} description={description} />;

<CSContentMedia
  media={media}
  direction="mediaContent"
  mobileOrder="contentMedia"
  ratio={{ sm: "1:1", lg: "7:5" }}
  align={{ xs: "start", lg: "center" }}
  gap={{ xs: "md", md: "xl" }}
  tone="surface"
  className="rounded-card p-6"
  eyebrow={category}
  title={title}
  headingAs="h3"
  actions={actions}
>
  {details}
</CSContentMedia>;
```

`media` is the required media slot. `eyebrow`, `title`, `description`, `children` and `actions` are optional. The title defaults to `h2` when present. `direction` defaults to `mediaContent`. `mobileOrder` defaults to `direction` and controls the source order. Use matching directions when both columns contain focusable controls and their order matters. `align` defaults to `center`. Give images alt text and intrinsic dimensions, or use a sized parent for `fill` images. The component composes `Grid`, `Stack`, `Group`, `CSEyebrow`, `CSHeading` and `CSText`.

## CSStickyContent

Use it to keep a sidebar, summary or preview in view beside longer content. `CSContentMedia` suits a regular split between media and editorial copy.

```tsx
import { CSStickyContent } from "@/components/ui/content-layouts";

<CSStickyContent sticky={summary}>{details}</CSStickyContent>;

<CSStickyContent
  sticky={sidebar}
  side="end"
  ratio={{ md: "1:1", lg: "1:2" }}
  stickyAt="lg"
  offset="var(--cs-space-30)"
  stickyLabel={sidebarLabel}
>
  {details}
</CSStickyContent>;
```

`sticky` and `children` are the required panes. `side` defaults to the logical inline `start` and determines reading order. `stickyAt` defaults to `lg` and applies from the later of that breakpoint and the first split breakpoint. Set it to `false` for a regular responsive split. `offset` defaults to the `--cs-space-30` token. Adjust it for the height of the nearest fixed or sticky header. A localized `stickyLabel` bounds the sticky pane to the available viewport height and makes its scroll region keyboard reachable. With the label omitted, tall content stays in document flow and the parent bounds how long it can stick. Ancestor overflow can change the scroll container. The component uses `Grid` and native CSS positioning.

Both splits accept `ratio` values `1:1`, `1:2`, `2:1`, `5:7` and `7:5`. The ratio describes the media or sticky pane first. Scalars start at `md` and use full-width columns below it. A responsive object sets its own first split breakpoint and inherits across later breakpoints. `CSContentMedia` defaults to `1:1` and `CSStickyContent` defaults to `5:7`. Both accept responsive `gap`, defaulting to `lg` on mobile and `xl` from `md`, plus optional `tone` (`canvas` or `surface`) and `className` on the wrapper.

## CSContentTimeline

Use it for sequential milestones, chronological events or a connected process description. Use the existing `CSFlowSteps` for the compact, vertical step-card format. Form navigation and workflow state belong to their owning feature.

```tsx
import { CSContentTimeline } from "@/components/ui/content-timeline";

<CSContentTimeline items={milestones} />;

<CSContentTimeline
  aria-label={timelineLabel}
  orientation={{ md: "horizontal" }}
  gap={{ xs: "sm", md: "lg" }}
  items={releases.map(({ id, year, summary }) => ({
    id,
    indicator: <time dateTime={year}>{year}</time>,
    content: summary,
  }))}
/>;
```

`items` is a list of `{ id, content, indicator?, className? }` objects with unique IDs and arbitrary React content. Default indicators show sequential numbers. Supply a short custom indicator for dates or icons, and place longer labels inside the item content. `orientation` defaults to `vertical` and supports responsive values. `align` defaults to `stretch` and accepts the layout alignment values. `gap` defaults to `md`. The connector defaults to `line`, accepts `none`, and supports `connectorClassName`. The timeline uses an ordered list with `Flex` and decorative connectors. Keep the list in chronological or intended reading order and switch to horizontal when there is enough space for the copy.
