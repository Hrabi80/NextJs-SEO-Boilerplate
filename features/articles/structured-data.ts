import type { ImageObject } from "schema-dts";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/locales";
import {
  createArticleSchema,
  createBreadcrumbSchema,
  createItemListSchema,
  createOrganizationSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  entityReference,
  getCanonicalLocalizedUrl,
  organizationId,
  pageEntityId,
} from "@/lib/seo/structured-data";
import { createTopicSchemas, topicReference } from "@/lib/seo/structured-data/schemas/topic";
import type { ArticleBlock, ArticleDefinition, ArticleTranslation } from "@/types/article";
import { articlePath } from "./services/utils/paths";

function articleCitations(content: readonly ArticleBlock[]): string[] | undefined {
  let inReferences = false;
  const citations = new Set<string>();
  for (const block of content) {
    if (block.type === "heading") {
      inReferences = block.purpose === "references";
    } else if (inReferences && block.type === "list") {
      for (const item of block.items) {
        if (typeof item === "string") continue;
        for (const token of item) {
          if (
            typeof token === "object" &&
            token.type === "link" &&
            typeof token.href === "string" &&
            /^https?:\/\//i.test(token.href) &&
            URL.canParse(token.href) &&
            new URL(token.href).origin !== new URL(siteConfig.url).origin
          ) {
            citations.add(token.href);
          }
        }
      }
    }
  }
  return citations.size ? [...citations] : undefined;
}

/** The localized listing uses the same order and entries as the published grid. */
export function createArticlesCollectionStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
  articles: readonly { translation: ArticleTranslation }[];
}) {
  const { locale, title, description, articles } = options;
  const url = getCanonicalLocalizedUrl(locale, "/articles");
  const listId = pageEntityId(url, "article-list");
  return createStructuredDataGraph([
    createWebPageSchema({
      type: "CollectionPage",
      id: pageEntityId(url, "collection"),
      url,
      locale,
      name: title,
      description,
      mainEntity: articles.length ? entityReference(listId) : undefined,
    }),
    ...(articles.length
      ? [
          createItemListSchema(
            listId,
            articles.map(({ translation }) => ({
              name: translation.title,
              url: getCanonicalLocalizedUrl(locale, articlePath(translation.slug)),
            })),
          ),
        ]
      : []),
  ]);
}

export function createArticleDetailStructuredData(options: {
  locale: Locale;
  article: ArticleDefinition;
  translation: ArticleTranslation;
  listingLabel: string;
  section: string;
}) {
  const { locale, article, translation, listingLabel, section } = options;
  const url = getCanonicalLocalizedUrl(locale, articlePath(translation.slug));
  const listingUrl = getCanonicalLocalizedUrl(locale, "/articles");
  const webPageId = pageEntityId(url, "webpage");
  const breadcrumbId = pageEntityId(url, "breadcrumb");
  const articleId = pageEntityId(url, "article");
  const title = translation.seo?.title ?? translation.title;
  const description = translation.seo?.description ?? translation.description;
  const { src, width, height } = article.coverImage;
  const imageUrl = new URL(src, siteConfig.url).href;
  const image: ImageObject = {
    "@type": "ImageObject",
    "@id": imageUrl,
    contentUrl: imageUrl,
    width: { "@type": "QuantitativeValue", value: width, unitText: "px" },
    height: { "@type": "QuantitativeValue", value: height, unitText: "px" },
  };
  const { about = [], mentions = [] } = article.topics ?? {};

  return createStructuredDataGraph([
    createWebPageSchema({
      id: webPageId,
      url,
      locale,
      name: title,
      description,
      breadcrumb: entityReference(breadcrumbId),
      mainEntity: entityReference(articleId),
      primaryImageOfPage: entityReference(imageUrl),
    }),
    createBreadcrumbSchema(breadcrumbId, [
      { name: listingLabel, url: listingUrl },
      { name: translation.title },
    ]),
    createArticleSchema({
      id: articleId,
      type: "BlogPosting",
      headline: translation.title,
      url,
      locale,
      description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      image: entityReference(imageUrl),
      authors:
        article.author.type === "person"
          ? {
              "@type": "Person",
              "@id": article.author.url,
              name: article.author.name,
              url: article.author.url,
            }
          : entityReference(organizationId),
      section,
      about: about.length ? about.map(topicReference) : undefined,
      mentions: mentions.length ? mentions.map(topicReference) : undefined,
      citation: articleCitations(translation.content),
      isPartOf: entityReference(pageEntityId(listingUrl, "collection")),
      mainEntityOfPage: entityReference(webPageId),
    }),
    image,
    createOrganizationSchema(),
    ...createTopicSchemas(locale, [...about, ...mentions]),
  ]);
}
