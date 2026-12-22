import type { WebPage } from "schema-dts";
import {
  entityReference,
  organizationId,
  pageEntityId,
  websiteId,
} from "@/lib/seo/structured-data/entities";
import { createStructuredDataGraph } from "@/lib/seo/structured-data/graph";
import { getCanonicalLocalizedUrl } from "@/lib/seo/urls";
import type { Locale } from "@/lib/locales";

export type WebPageSchemaOptions = {
  id: string;
  url: string;
  locale: Locale;
  name: string;
  description?: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  mainEntity?: { "@id": string };
  breadcrumb?: { "@id": string };
  about?: WebPage["about"];
  significantLink?: readonly string[];
  primaryImageOfPage?: WebPage["primaryImageOfPage"];
};

/** Describe one localized page and optionally link its main entity and breadcrumb. */
export function createWebPageSchema({
  id,
  url,
  locale,
  name,
  description,
  type = "WebPage",
  mainEntity,
  breadcrumb,
  about,
  significantLink,
  primaryImageOfPage,
}: WebPageSchemaOptions): WebPage {
  return {
    "@type": type,
    "@id": id,
    url,
    name,
    description,
    inLanguage: locale,
    isPartOf: entityReference(websiteId),
    mainEntity,
    breadcrumb,
    about,
    significantLink: significantLink?.length ? [...new Set(significantLink)] : undefined,
    primaryImageOfPage,
  };
}

export function createInformationalPageGraph(
  locale: Locale,
  href: Parameters<typeof getCanonicalLocalizedUrl>[1],
  name: string,
  description: string,
) {
  const url = getCanonicalLocalizedUrl(locale, href);
  return createStructuredDataGraph([
    createWebPageSchema({
      id: pageEntityId(url, "webpage"),
      url,
      locale,
      name,
      description,
      about: entityReference(organizationId),
    }),
  ]);
}
