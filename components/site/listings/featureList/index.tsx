import { Grid, Group } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSCheckList, CSHeading, CSText } from "@/components/ui";

export type CSFeatureListItem = {
  title: string;
  /** Short description under the title. */
  text?: string;
  /** Checked bullet points under the title (and text, if any). */
  points?: string[];
  /** Outline icon from `@/components/ui`, shown according to `iconStyle`. */
  icon?: ReactNode;
};
export type CSFeatureListProps = {
  items: CSFeatureListItem[];
  /** Columns on wide screens. `1` renders full-width rows separated by dividers. */
  columns?: 1 | 2 | 3;
  /** `tile`: icon in a tinted square above the title. `inline`: small icon before the title. */
  iconStyle?: "tile" | "inline";
  /** Heading level for document structure; visual size stays the same. */
  headingAs?: "h3" | "h4";
  className?: string;
};

/** Features separated by hairlines, each with a title and a description and/or checked points. */
export function CSFeatureList({
  items,
  columns = 2,
  iconStyle = "tile",
  headingAs = "h3",
  className,
}: CSFeatureListProps) {
  const rows = columns === 1;
  const span = rows ? 12 : { sm: 6, lg: columns === 3 ? 4 : 6 };
  return (
    <Grid
      component="ul"
      gap={rows ? 0 : "var(--cs-space-10)"}
      className={cn(rows && "border-b border-line", className)}
    >
      {items.map(({ title, text, points, icon }) => (
        <Grid.Col
          component="li"
          key={title}
          span={span}
          className={cn("border-t border-line-strong", rows ? "py-5" : "pt-8")}
        >
          {icon && iconStyle === "tile" && (
            <span
              aria-hidden="true"
              className="mb-5 flex size-12 items-center justify-center rounded-sm bg-brand-subtle text-fg"
            >
              {icon}
            </span>
          )}
          <Group wrap="nowrap" align="flex-start">
            {icon && iconStyle === "inline" && (
              <span aria-hidden="true" className="mt-0.5 text-link">
                {icon}
              </span>
            )}
            <div>
              <CSHeading as={headingAs} size="h4">
                {title}
              </CSHeading>
              {text && (
                <CSText tone="muted" className="mt-3">
                  {text}
                </CSText>
              )}
              {points && points.length > 0 && <CSCheckList items={points} className="mt-4" />}
            </div>
          </Group>
        </Grid.Col>
      ))}
    </Grid>
  );
}
