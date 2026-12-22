import { getTranslations } from "next-intl/server";
import { Faq } from "@/components/site/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { formatDate } from "@/utils/formatting";
import {
  formatReadingTime,
  getArticleAuthorName,
  mapArticleCards,
  mapArticleBody,
} from "@/features/articles/article.mapper";
import { getRelatedArticles } from "@/features/articles/services/recommendations";
import type { LocalizedArticle } from "@/features/articles/services/catalog";
import { getReadingTimeMinutes } from "@/features/articles/services/reading-time";
import { createArticleDetailStructuredData } from "@/features/articles/structured-data";
import { CSArticleHeader } from "@/components/site/Article/ArticleHeader";
import { CSArticleContent } from "@/components/site/Article/ArticleContent";
import { CSArticleAside } from "@/components/site/Article/ArticleAside";
import { CSArticleGridSection } from "@/components/site/Article/ArticleGridSection";

const titleId = "article-title";

/** Reusable article template: every article renders through this view from its data. */
export async function ArticleDetailView({ entry }: { entry: LocalizedArticle }) {
  const { article, translation, locale } = entry;
  const [t, common] = await Promise.all([
    getTranslations({ locale, namespace: "Articles" }),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  const category = t(`categories.${article.category}`);
  const structuredData = createArticleDetailStructuredData({
    locale,
    article,
    translation,
    listingLabel: common("articles"),
    section: category,
  });
  const body = mapArticleBody(translation.content, locale);
  const facts = [
    {
      label: t("published"),
      value: <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>,
    },
    ...(article.updatedAt
      ? [
          {
            label: t("updated"),
            value: <time dateTime={article.updatedAt}>{formatDate(article.updatedAt, locale)}</time>,
          },
        ]
      : []),
    { label: t("author"), value: getArticleAuthorName(article, t) },
    {
      label: t("readingTimeLabel"),
      value: formatReadingTime(getReadingTimeMinutes(translation), locale, t),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />

      <article aria-labelledby={titleId}>
        {/* Header */}
        <CSArticleHeader
          breadcrumb={{
            label: t("breadcrumb"),
            items: [
              { label: common("articles"), href: getPathname({ locale, href: "/articles" }) },
              { label: translation.title, current: true },
            ],
          }}
          category={category}
          title={translation.title}
          titleId={titleId}
          description={translation.description}
          facts={facts}
          image={{ ...article.coverImage, alt: translation.coverAlt }}
        />

        {/* Body */}
        <CSArticleContent
          blocks={body.blocks}
          codeLabel={t("codeLabel")}
          aside={
            <CSArticleAside
              label={t("asideLabel")}
              toc={{ label: t("tocLabel"), items: body.outline }}
              category={{ label: t("categoryLabel"), value: category }}
              cta={{
                kicker: t("ctaKicker"),
                title: t("ctaTitle"),
                text: t("ctaText"),
                action: { label: t("ctaAction"), href: getPathname({ locale, href: "/contact" }) },
              }}
            />
          }
        />

        {/* Article FAQ */}
        {translation.faq.length > 0 && (
          <Faq
            titleId="article-faq-title"
            kicker={t("faqKicker")}
            title={t("faqTitle")}
            items={[...translation.faq]}
          />
        )}
      </article>

      {/* Related articles: hidden when there are none */}
      <CSArticleGridSection
        titleId="related-articles-title"
        kicker={t("relatedKicker")}
        title={t("relatedTitle")}
        articles={mapArticleCards(getRelatedArticles(article, locale), locale, t)}
        prefetch={false}
        spacing="md"
      />
    </>
  );
}
