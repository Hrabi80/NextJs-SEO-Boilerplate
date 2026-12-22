import type { Locale } from "@/lib/locales";
import type { ArticleDefinition } from "@/types/article";
import { listArticles } from "./catalog";

/** The most recent other articles available in the same language. */
export function getRelatedArticles(current: ArticleDefinition, locale: Locale, limit = 3) {
  return listArticles(locale)
    .filter(({ article }) => article.id !== current.id)
    .slice(0, limit);
}
