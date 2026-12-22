import type { BreadcrumbList } from "schema-dts";

export type BreadcrumbEntry = { name: string; url?: string };

/** Build ordered breadcrumbs; the final current-page item has no link. */
export function createBreadcrumbSchema(
  id: string,
  entries: readonly BreadcrumbEntry[],
): BreadcrumbList {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: entries.map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      ...(url ? { item: url } : {}),
    })),
  };
}
