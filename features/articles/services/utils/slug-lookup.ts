import { articles } from "@/data/articles";
import { locales, type Locale } from "@/lib/locales";
import type { ArticleDefinition } from "@/types/article";
import { localize } from "./localization";

/* Arabic slugs can arrive percent-encoded; compare normalized Unicode text. */
function normalizeSlug(slug: string) {
  try {
    return decodeURIComponent(slug).normalize("NFC");
  } catch {
    return slug.normalize("NFC");
  }
}

export function findArticleBySlug(locale: Locale, slug: string) {
  const wanted = normalizeSlug(slug);
  for (const article of articles) {
    const entry = localize(article, locale);
    if (entry && entry.translation.slug.normalize("NFC") === wanted) return entry;
  }
  return null;
}

/** Find the article owning `slug` in any language for language switching. */
export function findArticleBySlugInAnyLocale(slug: string): ArticleDefinition | null {
  const wanted = normalizeSlug(slug);
  return articles.find((article) => locales.some((locale) => article.translations[locale]?.slug.normalize("NFC") === wanted)) ?? null;
}
