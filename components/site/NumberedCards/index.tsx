import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSSection, CSText, type CSSectionProps } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { Grid, Group } from "@/components/ui/layout";
import { CSSectionIntro, type CSSectionHeaderProps } from "@/components/site/headers/sectionIntro";
import { CSNumberedCard, type CSNumberedCardProps } from "@/components/site/cards/NumberedCard";

export type CSNumberedCardsItem = Pick<
  CSNumberedCardProps,
  "title" | "text" | "label" | "note" | "tone"
>;
export type CSNumberedCardsProps = CSSectionHeaderProps & {
  /** Regular cards, numbered after any featured cards. */
  items: CSNumberedCardsItem[];
  /** Optional larger cards shown first, two per row. */
  featuredItems?: CSNumberedCardsItem[];
  /** Columns for `items` on wide screens. */
  columns?: 3 | 4 | 5;
  marker?: CSNumberedCardProps["marker"];
  /**
   * `filled` (default): cards take the opposite background of the section.
   * `outlined`: cards share the section background and get a border.
   */
  cardStyle?: "filled" | "outlined";
  /** Highlighted line under the grid, with an optional leading icon. */
  footnote?: { text: string; icon?: ReactNode };
  /** Extra content under the grid, such as a `CSCallout`. */
  children?: ReactNode;
  /** Anchor target, for example for an in-page link from the hero. */
  id?: string;
  /** if the cards are on a surface background, the section can be set to canvas so the cards are visible.
  example: if the card is gray, the section should be set to white and vice versa */
  tone?: CSSectionProps["tone"];
  className?: string;
};

/** Section with a header and a grid of numbered cards, optionally led by larger featured cards. */
export function CSNumberedCards({
  items,
  featuredItems = [],
  columns = 3,
  marker,
  footnote,
  cardStyle = "filled",
  children,
  id,
  tone = "canvas",
  className,
  ...header
}: CSNumberedCardsProps) {
  const outlined = cardStyle === "outlined";
  // Filled cards use the opposite surface so they stay visible against the section background.
  const sectionCardTone = tone === "surface" ? "surface" : "canvas";
  const cardTone = outlined ? sectionCardTone : tone === "surface" ? "canvas" : "surface";
  return (
    <CSSection
      id={id}
      spacing="lg"
      tone={tone}
      aria-labelledby={header.titleId}
      className={cn(id && "scroll-mt-24", className)}
    >
      <Container>
        <CSSectionIntro {...header} />
        {featuredItems.length > 0 && (
          <Grid component="ol" columns={2} gap="xl" className="mt-14">
            {featuredItems.map((item, index) => (
              <Grid.Col key={item.title} component="li" span={{ md: 1 }}>
                <CSNumberedCard
                  number={index + 1}
                  size="lg"
                  marker={marker}
                  cardTone={cardTone}
                  bordered={outlined}
                  {...item}
                />
              </Grid.Col>
            ))}
          </Grid>
        )}
        <Grid
          component="ol"
          columns={columns * 2}
          gap="lg"
          start={featuredItems.length + 1}
          className={featuredItems.length > 0 ? "mt-8" : "mt-14"}
        >
          {items.map((item, index) => (
            <Grid.Col key={item.title} component="li" span={{ md: columns, lg: 2 }}>
              <CSNumberedCard
                number={featuredItems.length + index + 1}
                marker={marker}
                cardTone={cardTone}
                bordered={outlined}
                {...item}
              />
            </Grid.Col>
          ))}
        </Grid>
        {footnote && (
          <Group
            wrap="nowrap"
            gap="sm"
            className={cn(
              "mt-8 rounded-lg p-4",
              cardTone === "surface" ? "bg-surface" : "bg-canvas",
            )}
          >
            {footnote.icon && (
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-fg"
              >
                {footnote.icon}
              </span>
            )}
            <CSText size="label-lg">{footnote.text}</CSText>
          </Group>
        )}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </CSSection>
  );
}
