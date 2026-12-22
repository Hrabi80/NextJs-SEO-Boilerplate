import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import {
  CSBrowserIcon,
  CSClockIcon,
  CSDocumentIcon,
  CSLayersIcon,
  CSLinkIcon,
  CSSwapIcon,
} from "@/components/ui";
import type { IconCard } from "@/components/site/IconCards";
import type { CSFlowStep } from "@/components/site/FlowSteps";
import type { CSFeatureListItem } from "@/components/site/listings/featureList";
import type { CSOptionCard } from "@/components/site/listings/optionCards";
import type { CSComparisonRow } from "@/components/site/ComparisonTable";
import type { CSNumberedCardsItem } from "@/components/site/NumberedCards";
import type { WorkProject } from "@/components/site/listings/projectList";
import type { FaqItem } from "@/components/site/Faq";
import { projects, type ProjectKey } from "@/data/projects";
import type { FeaturedProjectMessages } from "@/types/project";
import { getProjectMessages, portfolioProjectPath } from "@/features/portfolio/project.mapper";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";

/** Stable identifiers for the CMS Solutions page lists, in display order. */
const teamFeatureIds = ["autonomy", "consistency", "visibility", "flexibility"] as const;
const serviceIds = [
  "custom",
  "headless",
  "website",
  "migration",
  "integrations",
  "maintenance",
] as const;
const everydayGroupIds = ["content", "editorial", "admin", "growth"] as const;
const optionIds = ["traditional", "headless"] as const;
const comparisonRowIds = [
  "architecture",
  "frontend",
  "editorial",
  "reuse",
  "integrations",
  "complexity",
] as const;
const payloadFlowIds = ["admin", "content", "website"] as const;
const payloadFeatureIds = [
  "content",
  "integrated",
  "openSource",
  "performance",
  "flexible",
] as const;
const seoGroupIds = ["editorial", "technical", "performance"] as const;
const experienceIds = [
  "corporate",
  "marketing",
  "catalogs",
  "editorial",
  "platforms",
  "multichannel",
] as const;
/** Portfolio projects featured on this page, with CMS-specific copy in the `CmsSolutions` namespace. */
const featuredProjectKeys = [] as const satisfies readonly ProjectKey[];
const processStepIds = ["understand", "design", "build", "launch", "support"] as const;
const faqIds = [] as const;

const serviceIcons: Record<(typeof serviceIds)[number], ReactNode> = {
  custom: <CSBrowserIcon size={20} />,
  headless: <CSLayersIcon size={20} />,
  website: <CSBrowserIcon size={20} />,
  migration: <CSSwapIcon size={20} />,
  integrations: <CSLinkIcon size={20} />,
  maintenance: <CSClockIcon size={20} />,
};
const payloadFlowIcons: Record<(typeof payloadFlowIds)[number], ReactNode> = {
  admin: <CSDocumentIcon size={20} />,
  content: <CSLayersIcon size={20} />,
  website: <CSBrowserIcon size={20} />,
};
const seoIcons: Record<(typeof seoGroupIds)[number], ReactNode> = {
  editorial: <CSDocumentIcon size={20} />,
  technical: <CSLayersIcon size={20} />,
  performance: <CSClockIcon size={20} />,
};
const experienceIcons: Record<(typeof experienceIds)[number], ReactNode> = {
  corporate: <CSBrowserIcon size={20} />,
  marketing: <CSLayersIcon size={20} />,
  catalogs: <CSBrowserIcon size={20} />,
  editorial: <CSSwapIcon size={20} />,
  platforms: <CSLinkIcon size={20} />,
  multichannel: <CSClockIcon size={20} />,
};

/** Localized CMS Solutions page lists, mapped to the props expected by the site components. */
export async function getCmsSolutionsContent(locale: Locale) {
  const [t, work] = await Promise.all([
    getTranslations({ locale, namespace: "CmsSolutions" }),
    getTranslations({ locale, namespace: "Work" }),
  ]);
  const strings = (key: Parameters<typeof t.raw>[0]) => t.raw(key) as string[];

  const teamFeatures: CSFeatureListItem[] = teamFeatureIds.map((id) => ({
    title: t(`team.features.${id}.title`),
    text: t(`team.features.${id}.text`),
  }));

  const services: IconCard[] = serviceIds.map((id) => ({
    title: t(`services.items.${id}.title`),
    text: t(`services.items.${id}.text`),
    icon: serviceIcons[id],
  }));

  const everydayGroups: CSFeatureListItem[] = everydayGroupIds.map((id) => ({
    title: t(`everyday.groups.${id}.title`),
    points: strings(`everyday.groups.${id}.points`),
  }));

  const options: CSOptionCard[] = optionIds.map((id) => ({
    title: t(`architecture.options.${id}.title`),
    text: t(`architecture.options.${id}.text`),
    diagram: strings(`architecture.options.${id}.diagram`),
    listTitle: t("architecture.listTitle"),
    points: strings(`architecture.options.${id}.points`),
  }));

  const comparisonRows: CSComparisonRow[] = comparisonRowIds.map((id) => ({
    label: t(`architecture.table.rows.${id}.label`),
    values: [
      t(`architecture.table.rows.${id}.traditional`),
      t(`architecture.table.rows.${id}.headless`),
    ],
  }));

  const payloadFlow: CSFlowStep[] = payloadFlowIds.map((id) => ({
    title: t(`payload.flow.${id}`),
    icon: payloadFlowIcons[id],
  }));

  const payloadFeatures: CSFeatureListItem[] = payloadFeatureIds.map((id) => ({
    title: t(`payload.features.${id}.title`),
    text: t(`payload.features.${id}.text`),
  }));

  const seoGroups: CSFeatureListItem[] = seoGroupIds.map((id) => ({
    title: t(`seo.groups.${id}.title`),
    points: strings(`seo.groups.${id}.points`),
    icon: seoIcons[id],
  }));

  const experiences: CSFeatureListItem[] = experienceIds.map((id) => ({
    title: t(`experiences.items.${id}.title`),
    text: t(`experiences.items.${id}.text`),
    icon: experienceIcons[id],
  }));

  const featuredCopy = t.raw("work.projects" as Parameters<typeof t.raw>[0]) as Record<string, FeaturedProjectMessages>;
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

  const processSteps: CSNumberedCardsItem[] = processStepIds.map((id) => ({
    title: t(`process.steps.${id}.title`),
    text: t(`process.steps.${id}.text`),
  }));

  const faqCopy = t.raw("faq.items" as Parameters<typeof t.raw>[0]) as Record<string, FaqItem>;
  const faq = faqIds.map((id) => faqCopy[id]);

  return {
    heroHighlights: strings("hero.highlights"),
    teamIntro: strings("team.intro"),
    teamFeatures,
    services,
    everydayGroups,
    options,
    comparisonColumns: strings("architecture.table.columns"),
    comparisonRows,
    payloadIntro: strings("payload.intro"),
    payloadFlow,
    payloadFeatures,
    seoGroups,
    seoCardParagraphs: strings("seo.card.paragraphs"),
    experiences,
    featuredProjects,
    migrationIntro: strings("migration.intro"),
    migrationFlow: strings("migration.flow"),
    migrationLists: (["considerations", "scenarios"] as const).map((id) => ({
      title: t(`migration.${id}.title`),
      points: strings(`migration.${id}.points`),
    })) satisfies CSFeatureListItem[],
    processIntro: strings("process.intro"),
    processSteps,
    faq,
  };
}
