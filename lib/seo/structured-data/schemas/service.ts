import type { OfferCatalog, Service } from "schema-dts";
import { defaultLocale } from "@/lib/locales";
import { getCanonicalLocalizedUrl } from "@/lib/seo/urls";
import {
  entityReference,
  organizationId,
  pageEntityId,
  serviceCatalogId,
  siteEntityId,
} from "../entities";

export type ServiceHref = Parameters<typeof getCanonicalLocalizedUrl>[1];
export type ServiceIdentity = { href: ServiceHref } | { key: string };

/** A card without its own page has a stable ID but no invented landing URL. */
export function serviceEntityId(identity: ServiceIdentity): string {
  return "href" in identity
    ? pageEntityId(getCanonicalLocalizedUrl(defaultLocale, identity.href), "service")
    : siteEntityId(`service-${identity.key}`);
}

export function createServiceSchema(options: {
  identity: ServiceIdentity;
  name: string;
  description?: string;
  serviceType?: string;
  audience?: Service["audience"];
  isRelatedTo?: Service["isRelatedTo"];
}): Service {
  const { identity, name, description, serviceType, audience, isRelatedTo } = options;
  return {
    "@type": "Service",
    "@id": serviceEntityId(identity),
    url: "href" in identity ? getCanonicalLocalizedUrl(defaultLocale, identity.href) : undefined,
    name,
    description,
    serviceType,
    audience,
    isRelatedTo,
    provider: entityReference(organizationId),
  };
}

export function createServiceCatalogSchema(
  name: string,
  href: ServiceHref,
  services: readonly ServiceIdentity[],
): OfferCatalog {
  return {
    "@type": "OfferCatalog",
    "@id": serviceCatalogId,
    name,
    url: getCanonicalLocalizedUrl(defaultLocale, href),
    numberOfItems: services.length,
    itemListElement: services.map((identity) => ({
      "@type": "Offer",
      offeredBy: entityReference(organizationId),
      itemOffered: entityReference(serviceEntityId(identity)),
    })),
  };
}
