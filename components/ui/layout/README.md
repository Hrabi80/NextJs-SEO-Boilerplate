# Layout primitives

Use these components for reusable layout inside Co-Scaling sections, cards, and forms. They use the Tailwind v4 styles already loaded by the app and work in Server and Client Components. Each primitive renders one native element and uses CSS for responsive behavior.

```tsx
import { Flex, Stack, Group, Grid, GridCol } from "@/components/ui/layout";
import type { LayoutSpacing, ResponsiveValue } from "@/components/ui/layout";
```

| Need | Use |
| --- | --- |
| Vertical layout | `Stack` |
| Horizontal layout | `Group` |
| Responsive direction changes or advanced flexbox | `Flex` |
| Responsive column layout | `Grid` with `Grid.Col` |
| Two-dimensional tracks and bento layouts | `Grid` with `mode="tracks"` |
| Typography, colors, borders, sizing, and decoration | Tailwind utilities and the design system |

## Responsive values and spacing

Every responsive prop takes a scalar or a `ResponsiveValue<T>` object. Scalars and `xs` set the mobile value. CSS inherits that value at later breakpoints until the next supplied value. Below the first supplied breakpoint, the component uses its default. Object keys may appear in any order. Explicit `0` and `false` are applied.

| Breakpoint | Minimum viewport width |
| --- | --- |
| `xs` | All widths |
| `sm` | 40rem (640px) |
| `md` | 48rem (768px) |
| `lg` | 64rem (1024px) |
| `xl` | 80rem (1280px) |

Pixel equivalents assume the browser's 16px default font size. These breakpoints use the existing Tailwind variants. Tailwind's `2xl:` is available through `className`.

| Spacing token | Design token | Value |
| --- | --- | --- |
| `xs` | `--cs-space-2` | 8px |
| `sm` | `--cs-space-3` | 12px |
| `md` | `--cs-space-4` | 16px |
| `lg` | `--cs-space-6` | 24px |
| `xl` | `--cs-space-8` | 32px |

Use `gap="md"` for semantic spacing and `gap={4}` for four pixels. CSS lengths, percentages, length functions, and custom properties also work, for example `gap={{ xs: 0, md: "2rem", xl: "var(--cs-space-12)" }}`. The resolver skips negative or non-finite numbers and strings outside the supported CSS forms. The browser resolves CSS functions and custom properties. Include a fallback if a custom property may be undefined.

An axis-specific value takes precedence over `gap` from the breakpoint where that axis receives a value. For example, `rowGap={{ sm: 0 }}` stays zero from `sm` onward even if `gap` changes at `md`. Below `sm`, the row gap follows `gap`.

## Common props

| Prop | Type | Default |
| --- | --- | --- |
| `component` | Native tag such as `"section"`, `"nav"`, `"ul"`, or `"li"` | `"div"` |
| `className` | `string` | — |
| `style` | `LayoutStyle` (React CSS properties and CSS custom properties) | — |
| `children` | `ReactNode` | — |
| Native attributes and `ref` | Inferred from `component` | — |

`Align` accepts `flex-start`, `flex-end`, `start`, `end`, `center`, `stretch`, and `baseline`. `Justify` accepts `flex-start`, `flex-end`, `start`, `end`, `center`, `space-between`, `space-around`, and `space-evenly`. `Wrap` in the tables denotes `nowrap`, `wrap`, or `wrap-reverse`.

## Flex

| Prop | Responsive type | Default |
| --- | --- | --- |
| `direction` | `ResponsiveValue<"row" \| "column" \| "row-reverse" \| "column-reverse">` | `row` |
| `align` | `ResponsiveValue<Align>` | `stretch` |
| `justify` | `ResponsiveValue<Justify>` | `flex-start` |
| `wrap` | `ResponsiveValue<Wrap>` | `nowrap` |
| `gap` | `ResponsiveValue<LayoutSpacing>` | `0` |
| `rowGap`, `columnGap` | `ResponsiveValue<LayoutSpacing>` | Follow `gap` |
| `inline` | `ResponsiveValue<boolean>` | `false` |

The About hero uses a column for its call to action and supporting text on mobile, then aligns them in a row.

```tsx
<Flex
  direction={{ xs: "column", sm: "row" }}
  align={{ xs: "flex-start", sm: "center" }}
  gap="md"
>
  <CSButton href="#approach">{cta}</CSButton>
  <CSText size="body-sm" tone="muted">{note}</CSText>
</Flex>
```

## Stack

| Prop | Responsive type | Default |
| --- | --- | --- |
| `gap` | `ResponsiveValue<LayoutSpacing>` | `md` |
| `align` | `ResponsiveValue<Align>` | `stretch` |
| `justify` | `ResponsiveValue<Justify>` | `flex-start` |

`Stack` fixes the direction to column. Use `gap={0}` for existing compositions that already set margins on individual children. `CSCheckList` uses a semantic list with a uniform gap.

```tsx
<Stack component="ul" gap="xs" className="text-fg-muted">
  {items.map((item) => (
    <Group key={item} component="li" align="flex-start" wrap="nowrap" gap="xs">
      <CSCheck size={14} className="mt-1 text-link" />
      <span>{item}</span>
    </Group>
  ))}
</Stack>
```

## Group

| Prop | Type | Default |
| --- | --- | --- |
| `gap` | `ResponsiveValue<LayoutSpacing>` | `md` |
| `align` | `ResponsiveValue<Align>` | `center` |
| `justify` | `ResponsiveValue<Justify>` | `flex-start` |
| `wrap` | `ResponsiveValue<Wrap>` | `wrap` |
| `grow` | `ResponsiveValue<boolean>` | `false` |
| `preventGrowOverflow` | `boolean` | `true` |

Use `wrap="nowrap"` for rows such as the desktop navbar that need to stay on one line. With `grow` and `preventGrowOverflow`, direct element children share the available line width after CSS subtracts the gaps. A zero flex basis and minimum inline size let unequal content share the same width. With `preventGrowOverflow={false}`, elements start from their intrinsic basis and grow with the remaining space.

```tsx
<Group
  component="nav"
  aria-label={navigationLabel}
  gap={4}
  wrap="nowrap"
  className="hidden lg:flex"
>
  {navigationLinks}
</Group>

<Group grow={{ xs: true, md: false }} gap="sm" wrap="nowrap">
  <CSButton href={contactHref}>{contactLabel}</CSButton>
  <CSButton href={workHref} variant="outlined">{workLabel}</CSButton>
</Group>
```

Growth applies to direct DOM elements. Fragments and Server Components participate through the elements they render. Wrap bare text in an element if it needs growth. A child's own margins, min/max width, or flex declarations can affect equal distribution. Give long unbroken content an appropriate wrapping or overflow utility.

## Grid and Grid.Col

By default, `Grid` is a wrapping flex container. It fills one line, wraps the next column when needed, and uses flex alignment and justification per line. Direct `Grid.Col` children receive the parent grid's sizing. A nested `Grid` starts a fresh configuration.

| Grid prop | Type | Default |
| --- | --- | --- |
| `mode` | `"flex"` or `"tracks"` | `flex` |
| `columns` | `ResponsiveValue<number>` (positive safe integer) | `12` |
| `gap` | `ResponsiveValue<LayoutSpacing>` | `md` |
| `gutter` | `ResponsiveValue<LayoutSpacing>` | Alias used when `gap` is omitted |
| `rowGap`, `columnGap` | `ResponsiveValue<LayoutSpacing>` | Follow `gap` |
| `align` | `ResponsiveValue<Align>` | `stretch` |
| `justify` | `ResponsiveValue<Justify>` | `flex-start` |
| `grow` | `ResponsiveValue<boolean>` | `false` |

| Grid.Col prop | Responsive type | Default |
| --- | --- | --- |
| `span` | `ResponsiveValue<number \| "auto" \| "content">` | All available tracks |
| `rowSpan` | `ResponsiveValue<number>` (positive safe integer, used in tracks mode) | `1` |
| `offset` | `ResponsiveValue<number>` (non-negative safe integer) | `0` |
| `order` | `ResponsiveValue<number>` (safe integer) | `0` |
| `align` | `ResponsiveValue<Align \| "auto">` | `auto` (parent alignment) |

`gap` takes priority over the entire `gutter` prop, including when `gap` starts at a later breakpoint. Numeric spans include the internal gaps for the tracks they cover. An offset adds that number of track widths and gaps at inline start. A column with `align` sets its own cross-axis alignment.

The portfolio list keeps native list markup and uses full-width cards on mobile, two per row from `sm`, and three per row from `lg`.

```tsx
<Grid component="ul" gap="lg">
  {projects.map((project) => (
    <Grid.Col component="li" key={project.href} span={{ sm: 6, lg: 4 }}>
      <CSDefaultCard {...project} eyebrow={project.sector} linkLabel={linkLabel} />
    </Grid.Col>
  ))}
</Grid>
```

`Grid.Col` is also exported as `GridCol`. The five-track example combines offsets, custom alignment, and an independent nested grid.

```tsx
<Grid columns={5} columnGap="lg" rowGap="sm">
  <Grid.Col span={{ xs: 5, md: 2 }} align="center">
    {summary}
  </Grid.Col>
  <GridCol span={{ xs: 5, md: 2 }} offset={{ md: 1 }}>
    <Grid columns={24} gap="xs">
      <Grid.Col span={12}>{primaryStat}</Grid.Col>
      <Grid.Col span={12}>{secondaryStat}</Grid.Col>
    </Grid>
  </GridCol>
</Grid>
```

With `grow`, numeric columns share leftover width on each row. `span="auto"` starts at zero and grows into available space, even when parent growth is off. `span="content"` takes its intrinsic width, capped by the row space after its offset. A long unbroken string may need `wrap-anywhere` or other content overflow handling.

Invalid column counts, spans, offsets, and orders are skipped so the preceding breakpoint or default applies. A numeric span larger than the configured count becomes full-width. Numeric flex offsets are capped at the number of remaining tracks. In flex mode, auto and content spans can reserve up to `columns - 1` tracks.

### Bento layouts with Grid tracks

`mode="tracks"` uses native CSS Grid with sparse row placement in DOM order. Supply `rowSpan` on the items that extend vertically and use any existing card or media component for surfaces. Unspecified spans fill a row. In this mode, `auto` and `content` both occupy one track. Use `justify-self-start` when an item should take its intrinsic width within that track. `offset` and `grow` apply to flex mode.

```tsx
import { Grid } from "@/components/ui/layout";
import { CSCard } from "@/components/ui";

<Grid mode="tracks" columns={{ xs: 1, md: 4 }} gap={{ xs: "sm", md: "lg" }}>
  <Grid.Col span={{ md: 2 }} rowSpan={{ md: 2 }}>
    <CSCard tone="surface" bordered className="h-full">{featured}</CSCard>
  </Grid.Col>
  <Grid.Col span={{ md: 2 }}>{overview}</Grid.Col>
  <Grid.Col span={{ md: 1 }}>{firstDetail}</Grid.Col>
  <Grid.Col span={{ md: 1 }}>{secondDetail}</Grid.Col>
</Grid>;
```

Keep items in reading order. The grid mirrors naturally in RTL. Use Tailwind grid placement when a layout needs named areas or explicit track positions.

## Semantics and overrides

- Pick the native tag from the content's semantics. Use `component="ul"` or `component="ol"` with `component="li"` children. Keep the page's shared `main` in its layout and connect named sections to their existing headings.
- Use CSS's logical start and end. Arabic inherits document direction and grid offsets use `margin-inline-start`.
- Grid order changes the visual order while the DOM, screen reader, and keyboard order continue to follow the JSX. Keep the visual and reading sequence aligned for interactive content.
- The layout declarations sit in Tailwind's components layer. Explicit Tailwind utilities in `className` take precedence over layout props for the CSS properties they set. Inline `style` takes precedence over normal utilities. Important declarations follow the CSS cascade. The order of words in `className` does not determine Tailwind's precedence.
- Use `gap` or `columnGap` when changing a Grid's horizontal gutter. The track calculation uses the prop value. A direct CSS gap override affects the gutter independently of that calculation.
- Import the same module in Server and Client Components. Event handlers and live refs belong inside a Client Component. Keep Server Component composition in JSX.

```tsx
<Stack component="section" aria-labelledby={titleId} gap="lg" className="rounded-card bg-surface p-6">
  <CSHeading id={titleId} as="h2" size="h3">{title}</CSHeading>
  {content}
</Stack>
```

## Migration and extensions

Keep the existing tags, ARIA attributes, layout breakpoints, and child order. Match the computed gap and wrapping before migrating. A Tailwind `flex` row usually becomes a `Group` with `wrap="nowrap"`. Match explicit CSS track widths and preserve different display modes across breakpoints.

The server-rendered navbar, footer, heroes, portfolio listings, numbered and icon cards, forms, and legal content illustrate the migration. Native CSS Grid remains in split heroes, FAQ and legal sidebars, banner variants, and other layouts with explicit tracks or placement. The footer links use native grid tracks to preserve French line wrapping at tablet widths. The loading screen uses `place-items-center`. The interactive menus and cookie controls use direct Tailwind utilities to keep the layout renderer outside the public client bundle. Compact icon treatments and composed roots such as `CSCard` or `Container` can also use direct utilities.

The supported API uses native tags, viewport breakpoints, and CSS props. Mantine's component-valued polymorphism, custom theme and Styles API, and container-query variants are outside this API. The design-system layout preview and tests exercise the features implemented here. [Mantine Flex](https://mantine.dev/core/flex/) · [Mantine Stack](https://mantine.dev/core/stack/) · [Mantine Group](https://mantine.dev/core/group/) · [Mantine Grid](https://mantine.dev/core/grid/)

Add shared responsive behavior through `responsive.ts` and expose public types through `index.ts`. Register finite utility candidates in `layout.css` so Tailwind can generate them at build time. Reuse the project spacing tokens. Keep declarations in the components layer so Tailwind utilities retain precedence. When adding a value or responsive property, cover its default, breakpoint inheritance, and computed behavior in `tests/layout`.

Run `npm run test:layout`. Set `SEMANTIC_BASE_URL` and `SEMANTIC_SKIP_WEBSERVER=1` to target an existing production build.
