import type { ReactNode } from "react";
import {
  CSEyebrow,
  CSHeading,
  CSSection,
  CSText,
  type CSSectionProps,
} from "@/components/ui/primitives";
import { Container } from "@/components/ui/layout";
import { CSBreadcrumb, type CSBreadcrumbItem } from "@/components/site/breadcrumb";

export type CSSplitHeroProps = {
  title: string;
  /** Visual shown beside the copy on wide screens and below it on small screens. */
  aside: ReactNode;
  kicker?: string;
  intro?: string;
  /** Actions or a short note rendered under the intro. */
  children?: ReactNode;
  /** Trail to the page's parent, shown above the kicker; mirror it in the page's BreadcrumbList data. */
  breadcrumb?: { label: string; items: CSBreadcrumbItem[] };
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Page-level hero section: kicker, the page's single h1 and intro on one side, a supporting visual on the other. */
export function CSSplitHero({
  title,
  aside,
  kicker,
  intro,
  children,
  breadcrumb,
  tone,
  spacing = "lg",
  className,
}: CSSplitHeroProps) {
  return (
    <CSSection tone={tone} spacing={spacing} className={className}>
      <Container>
        <header className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            {breadcrumb && (
              <CSBreadcrumb label={breadcrumb.label} items={breadcrumb.items} className="mb-8" />
            )}
            {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
            <CSHeading as="h1" size="h1" className="mt-4 text-balance lg:text-display-md">
              {title}
            </CSHeading>
            {intro && (
              <CSText size="body-lg" tone="muted" className="mt-6 max-w-2xl">
                {intro}
              </CSText>
            )}
            {children && <div className="mt-8">{children}</div>}
          </div>
          <div className="lg:col-span-5">{aside}</div>
        </header>
      </Container>
    </CSSection>
  );
}
