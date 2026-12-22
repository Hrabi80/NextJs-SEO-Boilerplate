import { Stack } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSSection, type CSSectionProps } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { CSSectionIntro, type CSSectionHeaderProps } from "@/components/site/headers/sectionIntro";

export type CSContentSectionProps = CSSectionHeaderProps & {
  /**
   * Content beside the header on wide screens (a feature list, a panel, a card…).
   * When set, the header sits in a narrower start column; without it the header spans the top.
   */
  aside?: ReactNode;
  /** Buttons or links rendered directly under the intro. */
  actions?: ReactNode;
  /** Image or illustration rendered under the intro and actions, in the header column. */
  media?: ReactNode;
  /** Full-width content below the header (and aside), stacked with consistent spacing. */
  children?: ReactNode;
  /** Anchor target, for example for an in-page link. */
  id?: string;
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/**
 * General-purpose page section: a header (kicker, title, intro), optional actions and media,
 * an optional aside beside the header, and optional full-width content underneath.
 * Compose the inner content from listings, cards and callouts instead of adding new section layouts.
 */
export function CSContentSection({
  aside,
  actions,
  media,
  children,
  id,
  tone,
  spacing = "lg",
  className,
  ...header
}: CSContentSectionProps) {
  const headerColumn = (
    <div>
      <CSSectionIntro {...header} />
      {actions && <div className="mt-8">{actions}</div>}
      {media && <div className="mt-8">{media}</div>}
    </div>
  );

  return (
    <CSSection
      id={id}
      tone={tone}
      spacing={spacing}
      aria-labelledby={header.titleId}
      className={cn(id && "scroll-mt-24", className)}
    >
      <Container>
        {aside ? (
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            {headerColumn}
            <div>{aside}</div>
          </div>
        ) : (
          headerColumn
        )}
        {children && <Stack gap="var(--cs-space-10)" className="mt-14">{children}</Stack>}
      </Container>
    </CSSection>
  );
}
