import type { getTranslations } from "next-intl/server";
import type { WorkProject } from "@/components/site/listings/projectList";
import type { Project, ProjectKey } from "@/data/projects";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import type { Engagement, ProjectMessages } from "@/types/project";

type WorkTranslations = Awaited<ReturnType<typeof getTranslations<"Work">>>;

export function portfolioProjectPath(slug: string) {
  return { pathname: "/portfolio/[slug]" as const, params: { slug } };
}

export function getProjectMessages(t: WorkTranslations, key: ProjectKey): ProjectMessages {
  return (t.raw("projects" as Parameters<typeof t.raw>[0]) as Record<string, ProjectMessages>)[key];
}

export function mapPortfolioProjects(
  projects: readonly Project[],
  locale: Locale,
  t: WorkTranslations,
): WorkProject[] {
  const tagLabels: Record<Engagement, string> = {
    build: t("tagBuild"),
    grow: t("tagGrow"),
    operate: t("tagOperate"),
  };

  return projects.map(({ key, slug, engagements, illustration }) => {
    const { sector, title, description } = getProjectMessages(t, key);
    return {
      sector,
      title,
      description,
      href: getPathname({ locale, href: portfolioProjectPath(slug) }),
      image: illustration,
      tags: engagements.map((engagement) => tagLabels[engagement]),
    };
  });
}
