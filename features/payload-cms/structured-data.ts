import { createCommercialPageGraph } from "@/features/service-pages/structured-data";
import type { Locale } from "@/lib/locales";
import { getCanonicalLocalizedUrl } from "@/lib/seo/urls";

/** Implementation service with the same CMS breadcrumb and projects as the page. */
export function createPayloadCmsStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
  serviceName: string;
  parentLabel: string;
  currentLabel: string;
  projects: readonly { href: string }[];
}) {
  return createCommercialPageGraph({
    ...options,
    href: "/payload-cms-nextjs",
    topics: ["payload-cms", "nextjs", "cms"],
    links: options.projects,
    relatedService: "/cms-solutions",
    trail: [
      {
        name: options.parentLabel,
        url: getCanonicalLocalizedUrl(options.locale, "/cms-solutions"),
      },
      { name: options.currentLabel },
    ],
  });
}
