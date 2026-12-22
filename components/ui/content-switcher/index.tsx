import type { ReactNode } from "react"
import { Group, Stack } from "@/components/ui/layout"
import { cn } from "@/lib/cn"
import { CSArrow } from "../icons"
import { CSBadge } from "../primitives/badge"
import { CSEyebrow } from "../primitives/eyebrow"
import { CSHeading, type CSHeadingProps } from "../primitives/heading"
import { CSLink } from "../primitives/link"
import { CSText } from "../primitives/text"
import {
  SwitcherControls,
  type SwitcherBehaviorProps,
} from "./switcher-controls"

export type CSContentSwitcherPanel = {
  media?: ReactNode
  eyebrow?: ReactNode
  title?: ReactNode
  headingAs?: CSHeadingProps["as"]
  description?: string
  children?: ReactNode
  links?: readonly { href: string; label: string }[]
  actions?: ReactNode
  tone?: "canvas" | "surface"
  className?: string
}

export type CSContentSwitcherItem = {
  value: string
  label: string
  title?: ReactNode
  description?: string
  tags?: readonly string[]
  icon?: ReactNode
  details?: ReactNode
  panel: CSContentSwitcherPanel
}

export type CSContentSwitcherProps = SwitcherBehaviorProps & {
  items: readonly CSContentSwitcherItem[]
  /** Localized name for the set of choices. */
  label: string
  heading?: ReactNode
  intro?: ReactNode
  className?: string
}

function SwitcherPanel({
  media,
  eyebrow,
  title,
  headingAs = "h3",
  description,
  children,
  links,
  actions,
  tone = "canvas",
  className,
}: CSContentSwitcherPanel) {
  return (
    <div
      className={cn(
        "h-full overflow-hidden rounded-card border border-line text-fg",
        tone === "canvas" ? "bg-canvas" : "bg-surface",
        className
      )}
    >
      {media != null && (
        <div className="relative aspect-16/10 overflow-hidden border-b border-line bg-surface">
          {media}
        </div>
      )}
      {(eyebrow ||
        title ||
        description ||
        children ||
        Boolean(links?.length) ||
        actions) && (
        <Stack gap="md" className="p-5 wrap-anywhere sm:p-6">
          {(eyebrow || title || description) && (
            <Stack gap="xs">
              {eyebrow && <CSEyebrow>{eyebrow}</CSEyebrow>}
              {title && (
                <CSHeading as={headingAs} size="h3" className="text-balance">
                  {title}
                </CSHeading>
              )}
              {description && (
                <CSText size="body-sm" tone="muted">
                  {description}
                </CSText>
              )}
            </Stack>
          )}
          {children}
          {Boolean(links?.length) && (
            <ul className="divide-y divide-line border-y border-line">
              {links?.map(({ href, label }) => (
                <li key={href}>
                  <CSLink
                    href={href}
                    prefetch={false}
                    className="flex items-center justify-between gap-3 py-2 text-label-lg"
                  >
                    <span>{label}</span>
                    <CSArrow size={14} />
                  </CSLink>
                </li>
              ))}
            </ul>
          )}
          {actions && <Group gap="sm">{actions}</Group>}
        </Stack>
      )}
    </div>
  )
}

/** Selectable cards with one shared detail area and server-renderable content slots. */
export function CSContentSwitcher({
  items,
  label,
  heading,
  intro,
  className,
  ...behavior
}: CSContentSwitcherProps) {
  if (!items.length) return null

  return (
    <div className={cn("min-w-0", className)}>
      {(heading || intro) && (
        <div className="mb-6 grid items-center gap-3 md:mb-10 md:grid-cols-2 md:gap-8">
          {heading && <div className="min-w-0 wrap-anywhere">{heading}</div>}
          {intro && (
            <div className="min-w-0 wrap-anywhere md:col-start-2">{intro}</div>
          )}
        </div>
      )}
      <SwitcherControls
        {...behavior}
        label={label}
        items={items.map(
          ({
            value,
            label,
            title,
            description,
            tags,
            icon,
            details,
            panel,
          }) => ({
            value,
            title: (
              <>
                {icon && (
                  <span aria-hidden="true" className="shrink-0">
                    {icon}
                  </span>
                )}
                {title === null ? (
                  <span className="sr-only">{label}</span>
                ) : (
                  (title ?? label)
                )}
              </>
            ),
            details:
              description || tags?.length || details ? (
                <>
                  {description && (
                    <span className="block text-label">{description}</span>
                  )}
                  {tags?.length ? (
                    <Group component="span" gap={"var(--cs-space-1)"}>
                      {tags.map((tag) => (
                        <CSBadge key={tag}>{tag}</CSBadge>
                      ))}
                    </Group>
                  ) : null}
                  {details}
                </>
              ) : undefined,
            panel: <SwitcherPanel {...panel} />,
          })
        )}
      />
    </div>
  )
}
