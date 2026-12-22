import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { projects } from "@/data/projects";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getProjectMessages, portfolioProjectPath } from "@/features/portfolio/project.mapper";
import { ProjectDetailView } from "./view";

type ProjectPageProps = PageProps<"/[locale]/portfolio/[slug]">;
type ProjectParams = ProjectPageProps["params"];

// Resolve unknown slugs before streaming a response so they return HTTP 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  // Static navigation needs one parameter set even when the portfolio is empty.
  return projects.length > 0 ? projects.map(({ slug }) => ({ slug })) : [{ slug: "not-found" }];
}

async function resolveProject(params: ProjectParams) {
  const { locale, slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!isLocale(locale) || !project) notFound();
  return { locale, project };
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { locale, project } = await resolveProject(params);
  const t = await getTranslations({ locale, namespace: "Work" });
  const copy = getProjectMessages(t, project.key);
  const title = t("caseStudy.metaTitle", { project: copy.title });
  const preview = {
    url: project.screenshots.overview,
    alt: copy.caseStudy.screenshots.overview,
    width: 1260,
    height: 840,
    type: "image/webp",
  };
  return createPageMetadata({
    locale,
    href: portfolioProjectPath(project.slug),
    title,
    description: copy.description,
    image: preview,
    type: "article",
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, project } = await resolveProject(params);
  return <ProjectDetailView locale={locale} project={project} />;
}
