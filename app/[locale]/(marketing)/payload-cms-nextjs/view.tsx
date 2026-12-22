import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Group, Stack } from "@/components/ui/layout";
import { CSArrow, CSButton, CSCallout, CSHeading, CSLink, CSText } from "@/components/ui";
import { CSSplitHero } from "@/components/heros/splitHero";
import { CSSplitContentSection } from "@/components/site/SplitContentSection";
import { CSFlowSteps } from "@/components/site/FlowSteps";
import { IconCards } from "@/components/site/IconCards";
import { CSContentSection } from "@/components/site/ContentSection";
import { CSFeatureList } from "@/components/site/listings/featureList";
import { LatestProjects } from "@/components/site/LatestProjects";
import { CSComparisonTable } from "@/components/site/ComparisonTable";
import { Faq } from "@/components/site/Faq";
import { CSBannerSection } from "@/components/site/BannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { isLocale } from "@/lib/locales";
import { getPayloadCmsContent } from "@/features/payload-cms/content";
import { createPayloadCmsStructuredData } from "@/features/payload-cms/structured-data";

/** In-page target of the hero's "Explore our Payload CMS projects" action. */
const projectsAnchor = "payload-projects";

/** Server Component: composes the localized Payload CMS & Next.js service page sections. */
export async function PayloadCmsView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, work, content] = await Promise.all([
    getTranslations({ locale, namespace: "PayloadCms" }),
    getTranslations({ locale, namespace: "Work" }),
    getPayloadCmsContent(locale),
  ]);
  const structuredData = createPayloadCmsStructuredData({
    locale,
    title: t("metaTitle"),
    description: t("metaDescription"),
    serviceName: t("serviceName"),
    parentLabel: t("breadcrumb.parent"),
    currentLabel: t("breadcrumb.current"),
    projects: content.featuredProjects,
  });
  const contactHref = getPathname({ locale, href: "/contact" });
  const portfolioHref = getPathname({ locale, href: "/portfolio" });
  const cmsSolutionsHref = getPathname({ locale, href: "/cms-solutions" });

  return (
    <>
      <JsonLd data={structuredData} />

      {/* Hero */}
      <CSSplitHero
        breadcrumb={{
          label: t("breadcrumb.label"),
          items: [
            { label: t("breadcrumb.parent"), href: cmsSolutionsHref },
            { label: t("breadcrumb.current"), current: true },
          ],
        }}
        kicker={t("hero.kicker")}
        title={t("hero.title")}
        intro={t("hero.intro")}
        aside={
          /*
           * Co-Scaling illustration of a generic content workspace, not a Payload screenshot.
           * The preferred visual, Payload's own admin/live-preview hero image
           * (https://payloadcms.com/, asset
           * https://l4wlsi8vxy8hre4v.public.blob.vercel-storage.com/hero-livepreview.webp),
           * is not used: as of 2026-12-02 no Payload page grants third parties permission to reuse
           * website imagery, and https://payloadcms.com/brand requires prior written permission for
           * commercial use of Payload marks. Swap it in only once written permission is on record.
           */
          <Image
            src="/content-workspace-cms-solutions.png"
            alt={t("hero.imageAlt")}
            width={511}
            height={258}
            unoptimized
            loading="eager"
            className="h-auto w-full"
          />
        }
      >
        <Stack gap="xl">
          <CSText tone="muted" className="max-w-2xl">
            {t("hero.body")}
          </CSText>
          <Group align="stretch" gap="sm">
            <CSButton href={contactHref} iconRight={<CSArrow />}>
              {t("hero.primary")}
            </CSButton>
            {content.featuredProjects.length > 0 && (
              <CSButton href={`#${projectsAnchor}`} variant="secondary">
                {t("hero.secondary")}
              </CSButton>
            )}
          </Group>
        </Stack>
      </CSSplitHero>

      {/* What is Payload CMS? */}
      <CSSplitContentSection
        tone="surface"
        titleId="payload-technology-title"
        kicker={t("technology.kicker")}
        title={t("technology.title")}
        paragraphs={content.technologyIntro}
        aside={
          <Stack gap="lg">
            <CSHeading as="h3" size="h4" className="text-balance">
              {t("technology.supportingTitle")}
            </CSHeading>
            <CSFlowSteps items={content.flow} />
          </Stack>
        }
      />

      {/* Why Payload CMS with Next.js? */}
      <IconCards
        tone="canvas"
        titleId="payload-foundations-title"
        kicker={t("foundations.kicker")}
        title={t("foundations.title")}
        intro={t("foundations.intro")}
        items={content.foundations}
      />

      {/* Update your content yourself */}
      <CSContentSection
        tone="surface"
        titleId="payload-management-title"
        kicker={t("management.kicker")}
        title={t("management.title")}
        intro={content.managementIntro}
        media={
          <Image
            src="/hero-cms-solutions.png"
            alt={t("management.imageAlt")}
            width={1056}
            height={457}
            unoptimized
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="h-auto w-full"
          />
        }
        aside={<CSFeatureList items={content.capabilities} />}
      >
        <CSCallout>{t("management.note")}</CSCallout>
      </CSContentSection>

      {/* Our Payload CMS projects */}
      <LatestProjects
        id={projectsAnchor}
        titleId="payload-projects-title"
        kicker={t("projects.kicker")}
        title={t("projects.title")}
        intro={t("projects.intro")}
        projects={content.featuredProjects}
        linkLabel={work("readCaseStudy")}
        viewAll={{ label: t("projects.viewAll"), href: portfolioHref }}
      />

      {/* Is Payload CMS right for you? */}
      <CSContentSection
        tone="surface"
        titleId="payload-fit-title"
        kicker={t("fit.kicker")}
        title={t("fit.title")}
        intro={t("fit.intro")}
      >
        <CSFeatureList items={content.fit} />
        <CSCallout>{t("fit.note")}</CSCallout>
      </CSContentSection>

      {/* Payload CMS or another CMS? */}
      <CSContentSection
        titleId="payload-comparison-title"
        kicker={t("comparison.kicker")}
        title={t("comparison.title")}
        intro={t("comparison.intro")}
      >
        <Stack gap="md">
          <CSComparisonTable
            wide
            caption={t("comparison.table.caption")}
            columns={content.comparisonColumns}
            rows={content.comparisonRows}
          />
          <CSText size="body-sm" tone="muted">
            {t("comparison.sourcesLabel")}{" "}
            {content.comparisonSources.map((source, index) => (
              <span key={source.href}>
                {index > 0 && t("comparison.sourceSeparator")}
                {/* Underlined: links inside running text must not rely on color alone. */}
                <CSLink href={source.href} className="underline">
                  {source.label}
                </CSLink>
              </span>
            ))}
            . {content.comparisonReviewed}.
          </CSText>
        </Stack>
        <CSFeatureList items={content.versus} />
        <CSCallout>{t("comparison.closing")}</CSCallout>
      </CSContentSection>

      {/* FAQ */}
      <Faq
        titleId="payload-faq-title"
        kicker={t("faq.kicker")}
        title={t("faq.title")}
        items={content.faq}
      />

      {/* Call to action */}
      <CSBannerSection
        align="center"
        showLogo={false}
        title={t("cta.title")}
        text={t("cta.text")}
        primaryAction={{ label: t("cta.primary"), href: contactHref, icon: <CSArrow /> }}
        secondaryAction={{ label: t("cta.secondary"), href: cmsSolutionsHref }}
      />
    </>
  );
}
