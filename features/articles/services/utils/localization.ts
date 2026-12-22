import type { Locale } from "@/lib/locales";
import type { ArticleDefinition, ArticleTranslation } from "@/types/article";

/** An article together with its translation in one language. */
export type LocalizedArticle = { article: ArticleDefinition; translation: ArticleTranslation; locale: Locale };

export function localize(article: ArticleDefinition, locale: Locale): LocalizedArticle | null {
  const translation = article.translations[locale];
  return translation ? { article, translation, locale } : null;
}

/** Newest first; ties fall back to the id so the order is deterministic. */
export function byPublicationDate(a: LocalizedArticle, b: LocalizedArticle) {
  return b.article.publishedAt.localeCompare(a.article.publishedAt) || a.article.id.localeCompare(b.article.id);
}
