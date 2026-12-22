import { Container, Grid, Group } from "@/components/ui/layout";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ProjectList } from "@/components/site/listings/projectList";
import { CSInformativeHeader } from "@/components/site/headers/informativeHeader";
import { CSInformationCards } from "@/components/site/listings/informationCards";
import {
  CSArrow,
  CSButton,
  CSCard,
  CSHeading,
  CSLink,
  CSSection,
  CSText,
} from "@/components/ui";
import { projects, type Project } from "@/data/projects";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import { getProjectMessages, mapPortfolioProjects } from "@/features/portfolio/project.mapper";
import { JsonLd } from "@/components/seo/JsonLd";
import { createPortfolioDetailStructuredData } from "@/features/portfolio/structured-data";

type ProjectDetailViewProps = { locale: Locale; project: Project };

const storySections = ["challenge", "approach", "outcome"] as const;
const highlights = ["first", "second", "third", "fourth"] as const;
const screenshots = ["overview", "detail"] as const;

export async function ProjectDetailView({ locale, project }: ProjectDetailViewProps) {
  const t = await getTranslations({ locale, namespace: "Work" });
  const { title: name, sector, caseStudy } = getProjectMessages(t, project.key);
  const siteDomain = new URL(project.siteUrl).hostname.replace(/^www\./, "");
  const related = projects.filter(({ slug }) => slug !== project.slug).slice(0, 3);
  const relatedItems = mapPortfolioProjects(related, locale, t);
  const facts = [
    { label: t("caseStudy.client"), value: <bdi>{name}</bdi> },
    ...(project.year !== undefined
      ? [
          {
            label: t("caseStudy.year"),
            value: new Intl.NumberFormat(locale, { useGrouping: false }).format(project.year),
          },
        ]
      : []),
    { label: t("caseStudy.role"), value: caseStudy.role },
    { label: t("caseStudy.stack"), value: caseStudy.stack },
  ];
  const structuredData = createPortfolioDetailStructuredData({
    locale,
    project,
    portfolioLabel: t("kicker"),
    name,
    caseStudy,
    related: relatedItems,
  });

  return (
    <Container size="lg">
      <JsonLd data={structuredData} />
      <article className="pb-20 pt-12 md:pb-24 md:pt-16">
        <CSInformativeHeader
          breadcrumbLabel={t("caseStudy.breadcrumb")}
          breadcrumbs={[
            { label: t("kicker"), href: getPathname({ locale, href: "/portfolio" }) },
            { label: <bdi>{name}</bdi>, current: true },
          ]}
          eyebrow={sector}
          title={caseStudy.headline}
          description={caseStudy.intro}
          facts={facts}
        />

        <Image
          src={project.illustration}
          alt=""
          width={1280}
          height={640}
          loading="eager"
          unoptimized
          className="mt-12 aspect-[2/1] h-auto w-full rounded-card bg-brand-subtle md:mt-14"
        />

        <CSInformationCards
          items={storySections.map((section) => ({
            id: section,
            title: t(`caseStudy.${section}`),
            description: caseStudy[section],
          }))}
        />

        <CSCard tone="inverse" padding="lg" className="mt-16 md:p-12 lg:mt-24">
          <Grid component="dl" columns={4} gap={{ xs: "lg", lg: "xl" }}>
            {highlights.map((highlight) => (
              <Grid.Col key={highlight} span={{ xs: 2, lg: 1 }}>
                <dt className="text-h4">{caseStudy.highlights[highlight].value}</dt>
                <dd className="mt-2 text-body-sm text-fg-inverse-muted">
                  {caseStudy.highlights[highlight].label}
                </dd>
              </Grid.Col>
            ))}
          </Grid>
        </CSCard>

        <Grid component="ul" columns={2} gap={20} className="mt-16 lg:mt-24">
          {screenshots.map((shot) => (
            <Grid.Col
              key={shot}
              component="li"
              span={{ sm: 1 }}
              className="overflow-hidden rounded-card border border-line bg-surface"
            >
              <Image
                src={project.screenshots[shot]}
                alt={caseStudy.screenshots[shot]}
                width={1260}
                height={840}
                sizes="(min-width: 1440px) 630px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[3/2] h-auto w-full"
              />
            </Grid.Col>
          ))}
        </Grid>

        <Group component="section" justify="space-between" gap="lg" className="mt-16 lg:mt-24">
          <div>
            <CSHeading as="h2" size="h3">
              {t("caseStudy.live")}
            </CSHeading>
            <CSText size="body-lg" className="mt-2">
              <CSLink href={project.siteUrl} target="_blank" rel="noopener noreferrer">
                <bdi>{siteDomain}</bdi>
              </CSLink>
            </CSText>
          </div>
          <CSButton
            href={project.siteUrl}
            variant="outlined"
            className="border-line!"
            iconRight={<CSArrow className="-rotate-45 rtl:rotate-45" />}
          >
            {t("caseStudy.visit")}
          </CSButton>
        </Group>
      </article>

      <CSSection spacing="md" className="pt-10">
        <CSHeading as="h2" size="h1">
          {t("caseStudy.moreWork")}
        </CSHeading>
        <ProjectList
          projects={relatedItems}
          linkLabel={t("readCaseStudy")}
          headingAs="h3"
          prefetch={false}
          className="mt-6"
        />
      </CSSection>
    </Container>
  );
}
