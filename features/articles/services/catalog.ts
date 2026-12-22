import { articles } from "@/data/articles";
import { locales, type Locale } from "@/lib/locales";
import type { ArticleDefinition } from "@/types/article";
import { findArticleBySlug, findArticleBySlugInAnyLocale } from "./utils/slug-lookup";
import { localize, byPublicationDate, type LocalizedArticle } from "./utils/localization";
import { articlePath } from "./utils/paths";
export { findArticleBySlug, findArticleBySlugInAnyLocale };
export type { LocalizedArticle };

/** Articles available in `locale`, newest first. */
export function listArticles(locale: Locale): LocalizedArticle[] {
  return articles
    .map((article) => localize(article, locale))
    .filter((entry): entry is LocalizedArticle => entry !== null)
    .sort(byPublicationDate);
}

export function findArticleById(id: string): ArticleDefinition | null {
  return articles.find((article) => article.id === id) ?? null;
}

/** Localized hrefs for hreflang and the sitemap. */
export function getLocalizedArticleHrefs(article: ArticleDefinition) {
  return Object.fromEntries(
    locales.flatMap((locale) => {
      const translation = article.translations[locale];
      return translation ? [[locale, articlePath(translation.slug)]] : [];
    }),
  ) as Partial<Record<Locale, ReturnType<typeof articlePath>>>;
}
