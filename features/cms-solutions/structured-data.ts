import { createCommercialPageGraph } from "@/features/service-pages/structured-data";
import type { Locale } from "@/lib/locales";

export function createCmsSolutionsStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
  serviceName: string;
  links: readonly { href: string }[];
}) {
  return createCommercialPageGraph({
    ...options,
    href: "/cms-solutions",
    topics: ["cms", "payload-cms"],
    relatedService: "/payload-cms-nextjs",
  });
}
