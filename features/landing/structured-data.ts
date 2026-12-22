import type { Locale } from "@/lib/locales";
import {
  createOrganizationSchema,
  createStructuredDataGraph,
  createWebsiteSchema,
  createWebPageSchema,
  getCanonicalLocalizedUrl,
  organizationId,
  pageEntityId,
} from "@/lib/seo/structured-data";

/** Assemble the homepage graph from its localized display text. */
export function createHomePageStructuredData(
  locale: Locale,
  title: string,
  description: string,
  hasCatalog: boolean,
) {
  const canonicalUrl = getCanonicalLocalizedUrl(locale, "/");
  const page = createWebPageSchema({
    id: pageEntityId(canonicalUrl, "webpage"),
    url: canonicalUrl,
    locale,
    name: title,
    description,
    mainEntity: { "@id": organizationId },
  });

  return createStructuredDataGraph([
    createOrganizationSchema({ description, hasCatalog }),
    createWebsiteSchema(),
    page,
  ]);
}
