import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import {
  CSBrowserIcon,
  CSClockIcon,
  CSCloudIcon,
  CSDocumentIcon,
  CSLayersIcon,
  CSLinkIcon,
  CSSuccessIcon,
  CSSwapIcon,
} from "@/components/ui";
import type { IconCard } from "@/components/site/IconCards";
import type { CSFlowStep } from "@/components/site/FlowSteps";
import type { CSFeatureListItem } from "@/components/site/listings/featureList";
import type { CSComparisonRow } from "@/components/site/ComparisonTable";
import type { WorkProject } from "@/components/site/listings/projectList";
import type { FaqItem } from "@/components/site/Faq";
import { projects, type ProjectKey } from "@/data/projects";
import type { FeaturedProjectMessages } from "@/types/project";
import { getProjectMessages, portfolioProjectPath } from "@/features/portfolio/project.mapper";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import { formatDate } from "@/utils/formatting";

/** Stable identifiers for the Payload CMS page lists, in display order. */
const flowIds = ["team", "admin", "website"] as const;
const foundationIds = [
  "architecture",
  "independence",
  "performance",
  "multilingual",
  "hosting",
  "integrations",
] as const;
const capabilityIds = [
  "edit",
  "media",
  "articles",
  "projects",
  "pages",
  "preview",
  "translations",
  "permissions",
] as const;
/**
 * Portfolio projects shown on this page, reusing `data/projects.ts`; page-specific copy lives in
 * the `PayloadCms` namespace.
 */
const featuredProjectKeys = [] as const satisfies readonly ProjectKey[];
const comparisonRowIds = [
  "payload",
  "wordpress",
  "strapi",
  "sanity",
  "contentful",
  "webflow",
] as const;
const versusIds = ["wordpress", "strapi", "sanity", "webflow"] as const;
const faqIds = [] as const;

/** Date the comparison table and its claims were last checked against the sources below. */
const comparisonReviewedOn = "2026-12-02";
/** Official documentation the comparison was checked against; product names are not translated. */
const comparisonSources = [
  { label: "Payload", href: "https://payloadcms.com/docs/getting-started/what-is-payload" },
  { label: "WordPress", href: "https://developer.wordpress.org/rest-api/" },
  { label: "Strapi", href: "https://docs.strapi.io/" },
  { label: "Sanity", href: "https://www.sanity.io/docs/content-lake" },
  { label: "Contentful", href: "https://www.contentful.com/developers/docs/concepts/data-model/" },
  {
    label: "Webflow",
    href: "https://help.webflow.com/hc/en-us/articles/33961386739347-How-do-I-export-my-Webflow-site-code",
  },
] as const;

const flowIcons: Record<(typeof flowIds)[number], ReactNode> = {
  team: <CSDocumentIcon size={20} />,
  admin: <CSLayersIcon size={20} />,
  website: <CSBrowserIcon size={20} />,
};
const foundationIcons: Record<(typeof foundationIds)[number], ReactNode> = {
  architecture: <CSLayersIcon size={20} />,
  independence: <CSDocumentIcon size={20} />,
  performance: <CSClockIcon size={20} />,
  multilingual: <CSSwapIcon size={20} />,
  hosting: <CSCloudIcon size={20} />,
  integrations: <CSLinkIcon size={20} />,
};

/** Localized Payload CMS page lists, mapped to the props expected by the site components. */
export async function getPayloadCmsContent(locale: Locale) {
  const [t, work] = await Promise.all([
    getTranslations({ locale, namespace: "PayloadCms" }),
    getTranslations({ locale, namespace: "Work" }),
  ]);
  const strings = (key: Parameters<typeof t.raw>[0]) => t.raw(key) as string[];

  const flow: CSFlowStep[] = flowIds.map((id) => ({
    title: t(`technology.flow.${id}.title`),
    text: t(`technology.flow.${id}.text`),
    icon: flowIcons[id],
    // Orange marks the CMS itself as the hub between the team and the website.
    tone: id === "admin" ? "accent" : "brand",
  }));

  const foundations: IconCard[] = foundationIds.map((id) => ({
    title: t(`foundations.items.${id}.title`),
    text: t(`foundations.items.${id}.text`),
    icon: foundationIcons[id],
  }));

  const capabilities: CSFeatureListItem[] = capabilityIds.map((id) => ({
    title: t(`management.capabilities.${id}.title`),
    text: t(`management.capabilities.${id}.text`),
  }));

  const featuredCopy = t.raw("projects.items" as Parameters<typeof t.raw>[0]) as Record<string, FeaturedProjectMessages>;
  const featuredProjects: WorkProject[] = featuredProjectKeys.flatMap((key) => {
    const project = projects.find((item) => item.key === key);
    const copy = featuredCopy[key];
    if (!project || !copy) return [];
    return [{
      ...copy,
      title: getProjectMessages(work, key).title,
      href: getPathname({ locale, href: portfolioProjectPath(project.slug) }),
      image: project.illustration,
    }];
  });

  const fit: CSFeatureListItem[] = [
    {
      title: t("fit.good.title"),
      points: strings("fit.good.points"),
      icon: <CSSuccessIcon size={20} />,
    },
    {
      title: t("fit.alternative.title"),
      points: strings("fit.alternative.points"),
      icon: <CSSwapIcon size={20} />,
    },
  ];

  const comparisonRows: CSComparisonRow[] = comparisonRowIds.map((id) => ({
    label: t(`comparison.table.rows.${id}.label`),
    values: strings(`comparison.table.rows.${id}.values`),
    highlighted: id === "payload",
  }));

  const versus: CSFeatureListItem[] = versusIds.map((id) => ({
    title: t(`comparison.versus.${id}.title`),
    text: t(`comparison.versus.${id}.text`),
  }));

  const faqCopy = t.raw("faq.items" as Parameters<typeof t.raw>[0]) as Record<string, FaqItem>;
  const faq = faqIds.map((id) => faqCopy[id]);

  return {
    technologyIntro: strings("technology.intro"),
    flow,
    foundations,
    managementIntro: strings("management.intro"),
    capabilities,
    featuredProjects,
    fit,
    comparisonColumns: strings("comparison.table.columns"),
    comparisonRows,
    versus,
    comparisonSources,
    comparisonReviewed: t("comparison.reviewed", {
      date: formatDate(comparisonReviewedOn, locale),
    }),
    faq,
  };
}
