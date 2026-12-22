import { siteConfig } from "@/config/site";
import type { TopicId } from "@/data/seo-topics";
import type { Locale } from "@/lib/locales";
import {
  createBreadcrumbSchema,
  createServiceSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  entityReference,
  getCanonicalLocalizedUrl,
  pageEntityId,
  serviceEntityId,
} from "@/lib/seo/structured-data";
import type { BreadcrumbEntry } from "@/lib/seo/structured-data/schemas/breadcrumb";
import type { ServiceHref } from "@/lib/seo/structured-data/schemas/service";
import { createTopicSchemas, topicReference } from "@/lib/seo/structured-data/schemas/topic";

export function createCommercialPageGraph(options: {
  locale: Locale;
  href: ServiceHref;
  serviceName: string;
  title: string;
  description: string;
  serviceType?: string;
  audience?: Parameters<typeof createServiceSchema>[0]["audience"];
  topics?: readonly TopicId[];
  links?: readonly { href: string }[];
  trail?: readonly BreadcrumbEntry[];
  relatedService?: ServiceHref;
}) {
  const {
    locale,
    href,
    serviceName,
    title,
    description,
    serviceType,
    topics = [],
    links,
    trail,
    relatedService,
  } = options;
  const url = getCanonicalLocalizedUrl(locale, href);
  const breadcrumb = trail?.length ? pageEntityId(url, "breadcrumb") : undefined;
  return createStructuredDataGraph([
    createWebPageSchema({
      id: pageEntityId(url, "webpage"),
      url,
      locale,
      name: title,
      description,
      mainEntity: entityReference(serviceEntityId({ href })),
      about: topics.length ? topics.map(topicReference) : undefined,
      significantLink: links?.map(({ href }) => new URL(href, siteConfig.url).href),
      breadcrumb: breadcrumb ? entityReference(breadcrumb) : undefined,
    }),
    createServiceSchema({
      identity: { href },
      name: serviceName,
      description,
      serviceType: serviceType ?? serviceName,
      audience: options.audience,
      isRelatedTo: relatedService
        ? entityReference(serviceEntityId({ href: relatedService }))
        : undefined,
    }),
    ...(trail && breadcrumb ? [createBreadcrumbSchema(breadcrumb, trail)] : []),
    ...createTopicSchemas(locale, topics),
  ]);
}
