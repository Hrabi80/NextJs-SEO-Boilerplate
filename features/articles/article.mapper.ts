import type { getTranslations } from "next-intl/server";
import type { CSArticleGridItem } from "@/components/site/listings/articleGrid";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import type { ArticleBlock, ArticleDefinition, ArticleLinkTarget, RichText } from "@/types/article";
import { formatDate, formatNumber } from "@/utils/formatting";
import { findArticleById, type LocalizedArticle } from "./services/catalog";
import { articlePath } from "./services/utils/paths";
import { getReadingTimeMinutes } from "./services/reading-time";
import type { CSArticleContentBlock } from "@/components/site/Article/ArticleContent";

type ArticlesTranslations = Awaited<ReturnType<typeof getTranslations<"Articles">>>;

/** Localized reading time, e.g. "6 min read". Numbers keep Western digits in every locale. */
export function formatReadingTime(minutes: number, locale: Locale, t: ArticlesTranslations) {
  return t("readingTime", { count: minutes, minutes: formatNumber(minutes, locale) });
}

export function getArticleAuthorName(article: ArticleDefinition, t: ArticlesTranslations) {
  return article.author.type === "person" ? article.author.name : t("organizationAuthor");
}

export function getArticleHref(locale: Locale, slug: string) {
  return getPathname({ locale, href: articlePath(slug) });
}

export function mapArticleCards(
  entries: readonly LocalizedArticle[],
  locale: Locale,
  t: ArticlesTranslations,
): CSArticleGridItem[] {
  return entries.map(({ article, translation }) => ({
    href: getArticleHref(locale, translation.slug),
    title: translation.title,
    description: translation.description,
    image: { ...article.coverImage, alt: translation.coverAlt },
    date: {
      dateTime: article.publishedAt,
      label: formatDate(article.publishedAt, locale, { month: "short" }),
    },
    category: t(`categories.${article.category}`),
    readingTime: formatReadingTime(getReadingTimeMinutes(translation), locale, t),
    actionLabel: t("readArticle"),
    filterValue: article.category,
  }));
}

/*
 * Resolve logical link targets for one language. A link to an article that is not
 * available in this language falls back to the localized articles listing, so content
 * never produces a broken link.
 */
function resolveLink(target: ArticleLinkTarget, locale: Locale): string {
  if (typeof target === "string") return target;
  if ("route" in target) return getPathname({ locale, href: target.route });
  if ("project" in target)
    return getPathname({ locale, href: { pathname: "/portfolio/[slug]", params: { slug: target.project } } });
  const linked = findArticleById(target.article)?.translations[locale];
  return linked ? getArticleHref(locale, linked.slug) : getPathname({ locale, href: "/articles" });
}

function resolveRichText(text: RichText, locale: Locale): RichText<string> {
  if (typeof text === "string") return text;
  return text.map((node) =>
    typeof node !== "string" && node.type === "link" ? { ...node, href: resolveLink(node.href, locale) } : node,
  );
}

/* IDs already used by the page shell and article template. */
const reservedIds = new Set(["main-content", "article-title", "article-faq-title", "related-articles-title"]);

/**
 * URL fragment from heading text, in the heading's own script: "Make every page crawlable"
 * → "make-every-page-crawlable", "قاعدة شيفرة واحدة" → "قاعدة-شيفرة-واحدة". Latin accents
 * and Arabic diacritics are dropped; composed letters such as أ are kept.
 */
export function headingAnchor(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export type ArticleOutlineItem = { id: string; label: string };

/**
 * Resolve links for one language and give every heading a unique anchor. Returns the
 * renderable blocks and the "On this page" outline of level-2 sections.
 */
export function mapArticleBody(
  blocks: readonly ArticleBlock[],
  locale: Locale,
): { blocks: CSArticleContentBlock[]; outline: ArticleOutlineItem[] } {
  const used = new Set(reservedIds);
  const outline: ArticleOutlineItem[] = [];
  const unique = (base: string) => {
    let id = base || "section";
    for (let suffix = 2; used.has(id); suffix += 1) id = `${base || "section"}-${suffix}`;
    used.add(id);
    return id;
  };

  const resolved = blocks.map((block): CSArticleContentBlock => {
    switch (block.type) {
      case "intro":
      case "paragraph":
      case "quote":
        return { ...block, text: resolveRichText(block.text, locale) };
      case "list":
        return { ...block, items: block.items.map((item) => resolveRichText(item, locale)) };
      case "table":
        return {
          ...block,
          head: block.head.map((cell) => resolveRichText(cell, locale)),
          rows: block.rows.map((row) => row.map((cell) => resolveRichText(cell, locale))),
        };
      case "heading": {
        const id = unique(block.id ?? headingAnchor(block.text));
        if (block.level === 2) outline.push({ id, label: block.text });
        return { ...block, id };
      }
      default:
        return block;
    }
  });
  return { blocks: resolved, outline };
}
