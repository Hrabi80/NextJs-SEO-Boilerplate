import { Container } from "@/components/ui/layout";
import { CSButton, CSSection, type CSSectionProps } from "@/components/ui";
import { CSArticleGrid, type CSArticleGridItem } from "@/components/site/listings/articleGrid";
import { CSArticleEmptyState } from "./empty-state";
import { CSSectionIntro, type CSSectionHeaderProps } from "@/components/site/headers/sectionIntro";
import { CSArticleFilter, CSArticleFilterOption } from "../ArticleFilter";

type CSArticleGridSectionProps = Partial<CSSectionHeaderProps> & {
  articles: CSArticleGridItem[];
  /** Shown when `articles` is empty. Without it, an empty section renders nothing. */
  emptyState?: { title: string; text: string; action?: { label: string; href: string } };
  /**
   * Optional filter buttons above the grid, matched against each item's `filterValue`.
   * The first option shows every article. See `CSArticleFilter`.
   */
  filter?: {
    label: string;
    options: CSArticleFilterOption[];
    emptyState: { title: string; text: string; actionLabel: string };
  };
  prefetch?: boolean;
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/**
 * Section wrapping `CSArticleGrid`. Used for the articles listing (no heading, with
 * category filters and an empty state) and for related articles (with a heading,
 * hidden when empty).
 */
export function CSArticleGridSection({
  articles,
  title,
  titleId,
  kicker,
  intro,
  emptyState,
  filter,
  prefetch,
  tone,
  spacing = "sm",
  className,
}: CSArticleGridSectionProps) {
  if (articles.length === 0 && !emptyState) return null;
  const hasHeading = Boolean(title && titleId);
  const grid = <CSArticleGrid articles={articles} headingAs={hasHeading ? "h3" : "h2"} prefetch={prefetch} />;

  return (
    <CSSection
      tone={tone}
      spacing={spacing}
      aria-labelledby={hasHeading ? titleId : undefined}
      className={className}
    >
      <Container>
        {hasHeading && (
          <CSSectionIntro title={title!} titleId={titleId!} kicker={kicker} intro={intro} className="mb-12" />
        )}
        {articles.length > 0 ? (
          filter ? (
            <CSArticleFilter label={filter.label} options={filter.options} emptyState={filter.emptyState}>
              {grid}
            </CSArticleFilter>
          ) : (
            grid
          )
        ) : (
          emptyState && (
            <CSArticleEmptyState
              title={emptyState.title}
              text={emptyState.text}
              action={
                emptyState.action && (
                  <CSButton href={emptyState.action.href} variant="secondary" className="mt-8">
                    {emptyState.action.label}
                  </CSButton>
                )
              }
            />
          )
        )}
      </Container>
    </CSSection>
  );
}
