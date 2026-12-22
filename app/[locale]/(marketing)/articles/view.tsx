import { getTranslations } from "next-intl/server";
import { CSPageHero } from "@/components/heros/defaultHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { articleCategories } from "@/data/articles/categories";
import type { Locale } from "@/lib/locales";
import { formatNumber } from "@/utils/formatting";
import { mapArticleCards } from "@/features/articles/article.mapper";
import { listArticles } from "@/features/articles/services/catalog";
import { createArticlesCollectionStructuredData } from "@/features/articles/structured-data";
import { CSArticleGridSection } from "@/components/site/Article/ArticleGridSection";

/** Server Component: localized article listing, newest first, with client-side category filters. */
export async function ArticlesView({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Articles" });
  const entries = listArticles(locale);
  const filterStatus = (count: number) => t("filterStatus", { count, number: formatNumber(count, locale) });
  const filterOptions = [
    { value: "all", label: t("filterAll"), count: entries.length, status: filterStatus(entries.length) },
    ...articleCategories.map((category) => {
      const count = entries.filter(({ article }) => article.category === category).length;
      return { value: category, label: t(`categories.${category}`), count, status: filterStatus(count) };
    }),
  ];
  const structuredData = createArticlesCollectionStructuredData({
    locale,
    title: t("metaTitle"),
    description: t("metaDescription"),
    articles: entries,
  });

  return (
    <>
      {structuredData && <JsonLd data={structuredData} />}

      {/* Introduction */}
      <CSPageHero kicker={t("kicker")} title={t("title")} intro={t("intro")} />

      {/* Articles */}
      <CSArticleGridSection
        articles={mapArticleCards(entries, locale, t)}
        emptyState={{
          title: t("emptyTitle"),
          text: t("emptyText"),
          action: { label: t("emptyAction"), href: getPathname({ locale, href: "/portfolio" }) },
        }}
        filter={{
          label: t("filterLabel"),
          options: filterOptions,
          emptyState: {
            title: t("filterEmptyTitle"),
            text: t("filterEmptyText"),
            actionLabel: t("filterEmptyAction"),
          },
        }}
        spacing="md"
        className="pt-4"
      />
    </>
  );
}
