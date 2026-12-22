import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { cn } from "@/lib/cn"
import {
  Flex,
  type Align,
  type Breakpoint,
  type LayoutSpacing,
  type ResponsiveValue,
} from "./layout"
import { responsiveEntries } from "./layout/responsive"

export type CSTimelineItem = {
  id: string
  indicator?: ReactNode
  content: ReactNode
  className?: string
}

type Orientation = "vertical" | "horizontal"
type Direction = "column" | "row"

export type CSContentTimelineProps = Pick<
  ComponentPropsWithoutRef<"ol">,
  "id" | "className" | "dir" | "lang" | "aria-label" | "aria-labelledby"
> & {
  items: readonly CSTimelineItem[]
  orientation?: ResponsiveValue<Orientation>
  align?: ResponsiveValue<Align>
  gap?: ResponsiveValue<LayoutSpacing>
  connector?: "line" | "none"
  connectorClassName?: string
}

/** An ordered sequence with optional connectors and caller-owned content. */
export function CSContentTimeline({
  items,
  orientation = "vertical",
  align = "stretch",
  gap = "md",
  connector = "line",
  connectorClassName,
  className,
  ...listProps
}: CSContentTimelineProps) {
  if (!items.length) return null

  const progression: Partial<Record<Breakpoint, Direction>> = { xs: "column" }
  const itemDirection: Partial<Record<Breakpoint, Direction>> = { xs: "row" }
  for (const [breakpoint, axis] of responsiveEntries(orientation)) {
    progression[breakpoint] = axis === "vertical" ? "column" : "row"
    itemDirection[breakpoint] = axis === "vertical" ? "row" : "column"
  }

  return (
    <Flex
      component="ol"
      {...listProps}
      role="list"
      direction={progression}
      align={align}
      gap={connector === "line" ? 0 : gap}
      className={className}
    >
      {items.map(({ id, indicator, content, className }, index) => {
        const connected = connector === "line" && index < items.length - 1
        return (
          <Flex
            component="li"
            key={id}
            direction={itemDirection}
            gap={gap}
            className="min-w-0 flex-1"
          >
            <Flex direction={progression} align="center" className="min-w-0">
              <span
                aria-hidden={indicator === undefined ? true : undefined}
                className="grid min-h-10 w-12 max-w-full shrink-0 place-items-center rounded-sm bg-brand-subtle px-1 text-center text-label wrap-anywhere text-fg"
              >
                {indicator === undefined ? index + 1 : indicator}
              </span>
              {connected && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-px grow bg-line-strong",
                    connectorClassName
                  )}
                />
              )}
            </Flex>
            <div
              className={cn(
                "min-w-0 flex-1 wrap-anywhere",
                connected && "pe-4 pb-6",
                className
              )}
            >
              {content}
            </div>
          </Flex>
        )
      })}
    </Flex>
  )
}
