import { siteConfig } from "@/config/site";

export function siteEntityId(fragment: string): string {
  return new URL(`#${fragment}`, siteConfig.url).href;
}

export const organizationId = siteEntityId("organization");
export const websiteId = siteEntityId("website");
export const logoId = siteEntityId("logo");
export const contactPointId = siteEntityId("contact-point");
export const serviceCatalogId = siteEntityId("service-catalog");

export function entityReference(id: string): { "@id": string } {
  return { "@id": id };
}

/** Page entity IDs are tied to canonical URLs, so translations get distinct page IDs. */
export function pageEntityId(
  canonicalUrl: string,
  fragment:
    | "webpage"
    | "breadcrumb"
    | "article"
    | "collection"
    | "service"
    | "case-study"
    | "project"
    | "client"
    | "article-list"
    | "project-list",
): string {
  return new URL(`#${fragment}`, canonicalUrl).href;
}
