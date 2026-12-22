import type { WebSite } from "schema-dts";
import { locales } from "@/lib/locales";
import { organizationId, websiteId } from "@/lib/seo/structured-data/entities";
import { siteConfig } from "@/config/site";

/** Describe the single multilingual website and its organization publisher. */
export function createWebsiteSchema(): WebSite {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: siteConfig.url,
    name: siteConfig.name,
    inLanguage: [...locales],
    publisher: { "@id": organizationId },
  };
}
