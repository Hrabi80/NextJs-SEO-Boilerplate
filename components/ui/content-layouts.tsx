import type { ReactNode } from "react"
import { cn } from "@/lib/cn"
import { Grid, Group, Stack, layoutBreakpoints } from "./layout"
import type {
  Align,
  Breakpoint,
  LayoutSpacing,
  LayoutStyle,
  ResponsiveValue,
} from "./layout"
import { resolveSpacing, responsiveEntries } from "./layout/responsive"
import { CSEyebrow } from "./primitives/eyebrow"
import { CSHeading, type CSHeadingProps } from "./primitives/heading"
import { CSText } from "./primitives/text"

const ratios = {
  "1:1": 6,
  "1:2": 4,
  "2:1": 8,
  "5:7": 5,
  "7:5": 7,
} as const

type ContentLayoutProps = {
  /** Ratio of the media or sticky column to the other column. Scalars start at md. */
  ratio?: ResponsiveValue<keyof typeof ratios>
  gap?: ResponsiveValue<LayoutSpacing>
  tone?: "canvas" | "surface"
  className?: string
}

const defaultGap = { xs: "lg", md: "xl" } as const
const toneClasses = {
  canvas: "bg-canvas text-fg",
  surface: "bg-surface text-fg",
}

function columnSpans(ratio: NonNullable<ContentLayoutProps["ratio"]>) {
  const entries = responsiveEntries(
    typeof ratio === "string" ? { md: ratio } : ratio
  )
  const lead: Partial<Record<Breakpoint, number>> = {}
  const follow: Partial<Record<Breakpoint, number>> = {}
  for (const [breakpoint, value] of entries) {
    lead[breakpoint] = ratios[value]
    follow[breakpoint] = 12 - ratios[value]
  }
  return { lead, follow, splitAt: entries[0]?.[0] }
}

export type CSContentMediaProps = ContentLayoutProps & {
  media: ReactNode
  direction?: "mediaContent" | "contentMedia"
  mobileOrder?: "mediaContent" | "contentMedia"
  align?: ResponsiveValue<Align>
  eyebrow?: ReactNode
  title?: ReactNode
  headingAs?: Exclude<CSHeadingProps["as"], "h1">
  description?: string
  children?: ReactNode
  actions?: ReactNode
}

/** Lay out caller-owned media and rich copy without imposing a page section. */
export function CSContentMedia({
  media,
  direction = "mediaContent",
  mobileOrder = direction,
  ratio = "1:1",
  gap = defaultGap,
  align = "center",
  tone,
  eyebrow,
  title,
  headingAs = "h2",
  description,
  children,
  actions,
  className,
}: CSContentMediaProps) {
  const { lead, follow, splitAt } = columnSpans(ratio)
  const reverse =
    splitAt && mobileOrder !== direction ? { [splitAt]: -1 } : undefined
  const mediaColumn = (
    <Grid.Col
      span={lead}
      order={direction === "mediaContent" ? reverse : undefined}
    >
      {media}
    </Grid.Col>
  )
  const copyColumn = (
    <Grid.Col
      span={follow}
      order={direction === "contentMedia" ? reverse : undefined}
    >
      <Stack gap="md" className="wrap-anywhere">
        {eyebrow && <CSEyebrow>{eyebrow}</CSEyebrow>}
        {title && (
          <CSHeading as={headingAs} size="h2">
            {title}
          </CSHeading>
        )}
        {description && <CSText tone="muted">{description}</CSText>}
        {children}
        {actions && <Group gap="sm">{actions}</Group>}
      </Stack>
    </Grid.Col>
  )

  return (
    <Grid
      gap={gap}
      align={align}
      className={cn(tone && toneClasses[tone], className)}
    >
      {mobileOrder === "mediaContent" ? (
        <>
          {mediaColumn}
          {copyColumn}
        </>
      ) : (
        <>
          {copyColumn}
          {mediaColumn}
        </>
      )}
    </Grid>
  )
}

const stickyClasses = {
  xs: "sticky top-(--cs-sticky-offset)",
  sm: "sm:sticky sm:top-(--cs-sticky-offset)",
  md: "md:sticky md:top-(--cs-sticky-offset)",
  lg: "lg:sticky lg:top-(--cs-sticky-offset)",
  xl: "xl:sticky xl:top-(--cs-sticky-offset)",
}

const boundedClasses = {
  xs: "max-h-(--cs-sticky-max-height) overflow-y-auto",
  sm: "sm:max-h-(--cs-sticky-max-height) sm:overflow-y-auto",
  md: "md:max-h-(--cs-sticky-max-height) md:overflow-y-auto",
  lg: "lg:max-h-(--cs-sticky-max-height) lg:overflow-y-auto",
  xl: "xl:max-h-(--cs-sticky-max-height) xl:overflow-y-auto",
}

export type CSStickyContentProps = ContentLayoutProps & {
  sticky: ReactNode
  children: ReactNode
  side?: "start" | "end"
  stickyAt?: Breakpoint | false
  offset?: LayoutSpacing
  /** Label a keyboard-scrollable sticky pane that fits within the viewport. */
  stickyLabel?: string
}

/** Native sticky positioning inside a responsive content split. */
export function CSStickyContent({
  sticky,
  children,
  side = "start",
  stickyAt = "lg",
  offset = "var(--cs-space-30)",
  stickyLabel,
  ratio = "5:7",
  gap = defaultGap,
  tone,
  className,
}: CSStickyContentProps) {
  const { lead, follow, splitAt } = columnSpans(ratio)
  const breakpoint =
    stickyAt !== false && splitAt
      ? layoutBreakpoints[
          Math.max(
            layoutBreakpoints.indexOf(stickyAt),
            layoutBreakpoints.indexOf(splitAt)
          )
        ]
      : undefined
  const bounded = Boolean(breakpoint && stickyLabel)
  const style: LayoutStyle = {
    "--cs-sticky-offset": resolveSpacing(offset) ?? "var(--cs-space-30)",
    "--cs-sticky-max-height":
      "max(0px, calc(100dvh - var(--cs-sticky-offset) - var(--cs-space-4)))",
  }
  const stickyColumn = (
    <Grid.Col
      span={lead}
      align="start"
      className={cn(
        breakpoint && stickyClasses[breakpoint],
        bounded && breakpoint && boundedClasses[breakpoint]
      )}
      style={breakpoint ? style : undefined}
      role={bounded ? "region" : undefined}
      aria-label={bounded ? stickyLabel : undefined}
      tabIndex={bounded ? 0 : undefined}
    >
      {sticky}
    </Grid.Col>
  )
  const contentColumn = <Grid.Col span={follow}>{children}</Grid.Col>

  return (
    <Grid gap={gap} className={cn(tone && toneClasses[tone], className)}>
      {side === "start" ? (
        <>
          {stickyColumn}
          {contentColumn}
        </>
      ) : (
        <>
          {contentColumn}
          {stickyColumn}
        </>
      )}
    </Grid>
  )
}
