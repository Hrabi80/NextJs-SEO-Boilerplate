import type { Locale } from "@/lib/locales";
import {
  createOrganizationSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  getCanonicalLocalizedUrl,
  organizationId,
  pageEntityId,
} from "@/lib/seo/structured-data";

/** Define the global organization alongside the localized contact document. */
export function createContactPageStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
}) {
  const { locale, title, description } = options;
  const canonicalUrl = getCanonicalLocalizedUrl(locale, "/contact");
  return createStructuredDataGraph([
    createOrganizationSchema(),
    createWebPageSchema({
      id: pageEntityId(canonicalUrl, "webpage"),
      url: canonicalUrl,
      locale,
      name: title,
      description,
      type: "ContactPage",
      mainEntity: { "@id": organizationId },
    }),
  ]);
}
