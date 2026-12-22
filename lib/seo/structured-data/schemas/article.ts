import type { Article, BlogPosting } from "schema-dts";
import { organizationId } from "@/lib/seo/structured-data/entities";

export type ArticleSchemaOptions = {
  id: string;
  type?: "Article" | "BlogPosting";
  headline: string;
  url: string;
  locale: string;
  description?: string;
  publishedTime?: string;
  modifiedTime?: string;
  image?: Article["image"];
  authors?: Article["author"];
  section?: string;
  about?: Article["about"];
  mentions?: Article["mentions"];
  citation?: Article["citation"];
  isPartOf?: Article["isPartOf"];
  /** The page this article is the main subject of, usually its localized WebPage node. */
  mainEntityOfPage?: { "@id": string };
};

/** Build article data from a real article's verified visible content and dates. */
export function createArticleSchema(options: ArticleSchemaOptions): Article | BlogPosting {
  return {
    "@type": options.type ?? "Article",
    "@id": options.id,
    headline: options.headline,
    url: options.url,
    inLanguage: options.locale,
    description: options.description,
    datePublished: options.publishedTime,
    dateModified: options.modifiedTime,
    image: options.image,
    author: options.authors,
    articleSection: options.section,
    about: options.about,
    mentions: options.mentions,
    citation: options.citation,
    isPartOf: options.isPartOf,
    mainEntityOfPage: options.mainEntityOfPage,
    publisher: { "@id": organizationId },
  };
}
