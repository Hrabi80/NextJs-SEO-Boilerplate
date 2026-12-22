import { CSSection, type CSSectionProps } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { Grid } from "@/components/ui/layout";
import { CSSectionIntro, type CSSectionHeaderProps } from "@/components/site/headers/sectionIntro";
import { CSLargeCard, type CSLargeCardProps } from "@/components/site/cards/LargeCard";

export type CSHugeCardsItem = Omit<CSLargeCardProps, "cardTone" | "headingAs" | "className"> & {
  /** Stable key for the list. */
  id: string;
};
export type CSHugeCardsProps = CSSectionHeaderProps & {
  items: CSHugeCardsItem[];
  tone?: CSSectionProps["tone"];
  className?: string;
};

/** Section with a header and a two-column grid of large statement cards. */
export function CSHugeCards({ items, tone = "canvas", className, ...header }: CSHugeCardsProps) {
  // Cards use the opposite surface so they stay visible against the section background.
  const cardTone = tone === "surface" ? "canvas" : "surface";
  return (
    <CSSection spacing="lg" tone={tone} aria-labelledby={header.titleId} className={className}>
      <Container>
        <CSSectionIntro {...header} />
        <Grid component="ul" columns={2} gap="xl" className="mt-14">
          {items.map(({ id, ...item }) => (
            <Grid.Col key={id} component="li" span={{ md: 1 }}>
              <CSLargeCard cardTone={cardTone} {...item} />
            </Grid.Col>
          ))}
        </Grid>
      </Container>
    </CSSection>
  );
}
