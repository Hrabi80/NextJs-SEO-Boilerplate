import type { ArticleDefinition } from "@/types/article";

/**
 * Every article, in any order (listings sort by `publishedAt`).
 * To add one: create `data/articles/<id>/` with `index.ts` and one file per language,
 * then register it here. See docs/articles.md.
 */
export const articles: readonly ArticleDefinition[] = [];
