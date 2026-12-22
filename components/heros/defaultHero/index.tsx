import { Container, Flex } from "@/components/ui/layout";
import type { ReactNode } from "react";
import {
  CSHeading,
  CSKicker,
  CSSection,
  CSText,
  type CSSectionProps,
} from "@/components/ui/primitives";

export type CSStat = { value: string; label: string };
export type CSPageHeroProps = {
  kicker?: string;
  title: string;
  intro?: string;
  stats?: CSStat[];
  children?: ReactNode;
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Page-level intro section: kicker, the page's single h1, intro copy, and optional key figures. */
export function CSPageHero({
  kicker,
  title,
  intro,
  stats,
  children,
  tone,
  spacing = "sm",
  className,
}: CSPageHeroProps) {
  return (
    <CSSection tone={tone} spacing={spacing} className={className}>
      <Container>
        <header className="max-w-3xl">
          {kicker && <CSKicker>{kicker}</CSKicker>}
          <CSHeading as="h1" size="display-md" className="mt-4">
            {title}
          </CSHeading>
          {intro && (
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-2xl">
              {intro}
            </CSText>
          )}
          {stats && stats.length > 0 && <CSStatList stats={stats} className="mt-8" />}
          {children}
        </header>
      </Container>
    </CSSection>
  );
}

export function CSStatList({ stats, className }: { stats: CSStat[]; className?: string }) {
  return (
    <Flex component="dl" wrap="wrap" rowGap="md" columnGap="var(--cs-space-12)" className={className}>
      {stats.map((stat) => (
        <Flex key={stat.label} direction="column-reverse" gap={4}>
          <dt className="text-label text-fg-muted">{stat.label}</dt>
          <dd className="text-h3 text-brand">{stat.value}</dd>
        </Flex>
      ))}
    </Flex>
  );
}
