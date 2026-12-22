import { organizationExpertise as expertise } from "@/data/seo-topics";
import { createTopicSchemas, topicReference } from "@/lib/seo/structured-data/schemas/topic";
import type { Locale } from "@/lib/locales";
import {
  createOrganizationSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  getCanonicalLocalizedUrl,
  organizationId,
  pageEntityId,
} from "@/lib/seo/structured-data";

/** Assemble the localized AboutPage graph describing the organization. */
export function createAboutPageStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
}) {
  const { locale, title, description } = options;
  const canonicalUrl = getCanonicalLocalizedUrl(locale, "/about");

  return createStructuredDataGraph([
    createOrganizationSchema({
      description,
      knowsAbout: expertise.length ? expertise.map(topicReference) : undefined,
    }),
    ...createTopicSchemas(locale, expertise),
    createWebPageSchema({
      id: pageEntityId(canonicalUrl, "webpage"),
      url: canonicalUrl,
      locale,
      name: title,
      description,
      type: "AboutPage",
      mainEntity: { "@id": organizationId },
    }),
  ]);
}
