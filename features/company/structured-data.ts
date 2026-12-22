import type { Service } from "@/data/services";
import { serviceIdentity } from "@/data/service-pages";
import type { Locale } from "@/lib/locales";
import {
  createServiceCatalogSchema,
  createServiceSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  entityReference,
  getCanonicalLocalizedUrl,
  pageEntityId,
  serviceCatalogId,
} from "@/lib/seo/structured-data";

export function createServicesIndexGraph(
  locale: Locale,
  name: string,
  description: string,
  catalogName: string,
  services: readonly Service[],
) {
  const url = getCanonicalLocalizedUrl(locale, "/services");
  const identities = services.map(({ id }) => serviceIdentity(id));
  return createStructuredDataGraph([
    createWebPageSchema({
      type: "CollectionPage",
      id: pageEntityId(url, "webpage"),
      url,
      locale,
      name,
      description,
      mainEntity: services.length ? entityReference(serviceCatalogId) : undefined,
    }),
    ...(services.length ? [createServiceCatalogSchema(catalogName, "/services", identities)] : []),
    ...services.flatMap(({ title, text }, index) => {
      const identity = identities[index];
      return "href" in identity
        ? []
        : [createServiceSchema({ identity, name: title, description: text })];
    }),
  ]);
}
