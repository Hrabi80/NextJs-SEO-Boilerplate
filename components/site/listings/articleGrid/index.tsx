import { Grid } from "@/components/ui/layout";
import { CSArticleCard, type CSArticleCardProps } from "@/components/site/cards/ArticleCard";

/**
 * A card plus an optional filter value, rendered as `data-filter-value` on the list item
 * so `CSArticleFilter` can show or hide it without re-rendering the card.
 */
export type CSArticleGridItem = CSArticleCardProps & { filterValue?: string };

type CSArticleGridProps = {
  articles: CSArticleGridItem[];
  /** Card heading level: `h2` directly under the page title, `h3` under a section heading. */
  headingAs?: CSArticleCardProps["headingAs"];
  prefetch?: boolean;
  className?: string;
};

/** Responsive article list: one column on mobile, two on tablets, three on desktop. */
export function CSArticleGrid({ articles, headingAs, prefetch, className }: CSArticleGridProps) {
  return (
    <Grid component="ul" rowGap={{ xs: "xl", lg: 56 }} columnGap="lg" className={className}>
      {articles.map(({ filterValue, ...article }) => (
        <Grid.Col key={article.href} component="li" span={{ md: 6, lg: 4 }} data-filter-value={filterValue}>
          <CSArticleCard {...article} headingAs={headingAs} prefetch={prefetch} />
        </Grid.Col>
      ))}
    </Grid>
  );
}
