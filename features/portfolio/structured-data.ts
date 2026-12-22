import type { CreativeWork, Organization } from "schema-dts";
import { siteConfig } from "@/config/site";
import { serviceIdentity } from "@/data/service-pages";
import { defaultLocale, type Locale } from "@/lib/locales";
import {
  createBreadcrumbSchema,
  createItemListSchema,
  createStructuredDataGraph,
  createWebPageSchema,
  entityReference,
  getCanonicalLocalizedUrl,
  organizationId,
  pageEntityId,
  serviceEntityId,
} from "@/lib/seo/structured-data";
import { createTopicSchemas, topicReference } from "@/lib/seo/structured-data/schemas/topic";
import type { ProjectDefinition, ProjectMessages } from "@/types/project";
import { portfolioProjectPath } from "./project.mapper";

export function createPortfolioCollectionStructuredData(options: {
  locale: Locale;
  title: string;
  description: string;
  items: readonly { href: string; title: string }[];
}) {
  const { locale, title, description, items } = options;
  const url = getCanonicalLocalizedUrl(locale, "/portfolio");
  const listId = pageEntityId(url, "project-list");
  return createStructuredDataGraph([
    createWebPageSchema({
      type: "CollectionPage",
      id: pageEntityId(url, "collection"),
      url,
      locale,
      name: title,
      description,
      mainEntity: items.length ? entityReference(listId) : undefined,
    }),
    ...(items.length
      ? [
          createItemListSchema(
            listId,
            items.map(({ href, title }) => ({
              name: title,
              url: new URL(href, siteConfig.url).href,
            })),
          ),
        ]
      : []),
  ]);
}

/** The localized write-up and the delivered work have different identities. */
export function createPortfolioDetailStructuredData(options: {
  locale: Locale;
  project: ProjectDefinition;
  portfolioLabel: string;
  name: string;
  caseStudy: Pick<ProjectMessages["caseStudy"], "headline" | "intro" | "approach">;
  related: readonly { href: string }[];
}) {
  const { locale, project, portfolioLabel, name, caseStudy, related } = options;
  const href = portfolioProjectPath(project.slug);
  const url = getCanonicalLocalizedUrl(locale, href);
  const projectUrl = getCanonicalLocalizedUrl(defaultLocale, href);
  const listingUrl = getCanonicalLocalizedUrl(locale, "/portfolio");
  const pageId = pageEntityId(url, "webpage");
  const studyId = pageEntityId(url, "case-study");
  const breadcrumbId = pageEntityId(url, "breadcrumb");
  const projectId = pageEntityId(projectUrl, "project");
  const clientId = pageEntityId(projectUrl, "client");
  const {
    topics = [],
    relatedServices = [],
    verifiedClient,
    createdByPublisher,
    deliveryType,
  } = project;
  const client: Organization | undefined = verifiedClient
    ? {
        "@type": "Organization",
        "@id": clientId,
        name,
        url: project.siteUrl,
      }
    : undefined;
  const work: CreativeWork = {
    "@type": deliveryType ?? "CreativeWork",
    "@id": projectId,
    name,
    description: caseStudy.approach,
    url: deliveryType === "WebSite" ? project.siteUrl : undefined,
    creator: createdByPublisher ? entityReference(organizationId) : undefined,
    mentions: topics.length ? topics.map(topicReference) : undefined,
  };
  const study: CreativeWork = {
    "@type": "CreativeWork",
    "@id": studyId,
    name: caseStudy.headline,
    description: caseStudy.intro,
    url,
    inLanguage: locale,
    publisher: entityReference(organizationId),
    mainEntityOfPage: entityReference(pageId),
    isPartOf: entityReference(pageEntityId(listingUrl, "collection")),
    about: [entityReference(projectId), ...(client ? [entityReference(clientId)] : [])],
    mentions: relatedServices.length
      ? relatedServices.map((id) => entityReference(serviceEntityId(serviceIdentity(id))))
      : undefined,
  };
  return createStructuredDataGraph([
    createWebPageSchema({
      id: pageId,
      url,
      locale,
      name: caseStudy.headline,
      description: caseStudy.intro,
      mainEntity: entityReference(studyId),
      breadcrumb: entityReference(breadcrumbId),
      significantLink: related.map(({ href }) => new URL(href, siteConfig.url).href),
    }),
    createBreadcrumbSchema(breadcrumbId, [{ name: portfolioLabel, url: listingUrl }, { name }]),
    study,
    work,
    ...(client ? [client] : []),
    ...createTopicSchemas(locale, topics),
  ]);
}
