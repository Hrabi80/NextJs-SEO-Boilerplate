import { Container, Grid, Stack } from "@/components/ui/layout";
import type { ReactNode } from "react";
import {
  CSCard,
  CSHeading,
  CSEyebrow,
  CSSection,
  CSText,
  type CSSectionProps,
} from "@/components/ui";

export type IconCard = { title: string; text: string; icon: ReactNode };
export type IconCardsProps = {
  title: string;
  items: IconCard[];
  /** Unique id linking the section landmark to its heading. */
  titleId: string;
  kicker?: string;
  intro?: string;
  /**
   * Section background. `surface` (default) shows bordered white cards;
   * `canvas` shows borderless gray cards, so the cards always contrast with the section.
   */
  tone?: Extract<CSSectionProps["tone"], "canvas" | "surface">;
  className?: string;
};

/** Surface section with a centered title block and a three-column grid of icon cards. */
export function IconCards({
  title,
  items,
  titleId,
  kicker,
  intro,
  tone = "surface",
  className,
}: IconCardsProps) {
  const onSurface = tone === "surface";
  return (
    <CSSection spacing="md" tone={tone} aria-labelledby={titleId} className={className}>
      <Container>
        <Stack gap={0} align="center" className="mx-auto max-w-3xl text-center">
          {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
          <CSHeading id={titleId} as="h2" size="h1" className="mt-4">
            {title}
          </CSHeading>
          {intro && (
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-2xl">
              {intro}
            </CSText>
          )}
        </Stack>
        <Grid component="ul" gap={{ xs: "lg", lg: "var(--cs-space-10)" }} className="mt-14">
          {items.map((item) => (
            <Grid.Col key={item.title} component="li" span={{ md: 6, lg: 4 }}>
              <CSCard
                bordered={onSurface}
                tone={onSurface ? "canvas" : "surface"}
                padding="lg"
                className="h-full"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-sm bg-brand-subtle text-fg"
                >
                  {item.icon}
                </span>
                <CSHeading as="h3" size="h4" className="mt-6">
                  {item.title}
                </CSHeading>
                <CSText tone="muted" className="mt-4">
                  {item.text}
                </CSText>
              </CSCard>
            </Grid.Col>
          ))}
        </Grid>
      </Container>
    </CSSection>
  );
}
