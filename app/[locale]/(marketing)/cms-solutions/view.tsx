import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CSArrow, CSButton, CSCallout } from "@/components/ui";
import { CSCenteredHero } from "@/components/heros/centeredHero";
import { CSContentSection } from "@/components/site/ContentSection";
import { CSFeatureList } from "@/components/site/listings/featureList";
import { IconCards } from "@/components/site/IconCards";
import { CSOptionCards } from "@/components/site/listings/optionCards";
import { CSComparisonTable } from "@/components/site/ComparisonTable";
import { CSFlowSteps } from "@/components/site/FlowSteps";
import { CSFlowChips } from "@/components/site/FlowChips";
import { CSInfoCard } from "@/components/site/cards/InfoCard";
import { CSRelatedLinks } from "@/components/site/RelatedLinks";
import { LatestProjects } from "@/components/site/LatestProjects";
import { CSNumberedCards } from "@/components/site/NumberedCards";
import { Faq } from "@/components/site/Faq";
import { CSBannerSection } from "@/components/site/BannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { isLocale } from "@/lib/locales";
import { getCmsSolutionsContent } from "@/features/cms-solutions/content";
import { createCmsSolutionsStructuredData } from "@/features/cms-solutions/structured-data";
import { findArticleById } from "@/features/articles/services/catalog";
import { getArticleHref } from "@/features/articles/article.mapper";

const payloadArticleId: string = "";

/** Server Component: composes the localized CMS Solutions page sections. */
export async function CmsSolutionsView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, work, content] = await Promise.all([
    getTranslations({ locale, namespace: "CmsSolutions" }),
    getTranslations({ locale, namespace: "Work" }),
    getCmsSolutionsContent(locale),
  ]);
  const contactHref = getPathname({ locale, href: "/contact" });
  const portfolioHref = getPathname({ locale, href: "/portfolio" });
  const servicesHref = getPathname({ locale, href: "/services" });
  const payloadHref = getPathname({ locale, href: "/payload-cms-nextjs" });
  const payloadArticle = payloadArticleId ? findArticleById(payloadArticleId)?.translations[locale] : undefined;
  const payloadArticleHref = payloadArticle ? getArticleHref(locale, payloadArticle.slug) : undefined;

  const structuredData = createCmsSolutionsStructuredData({
    locale,
    title: t("metaTitle"),
    description: t("metaDescription"),
    serviceName: t("hero.titleLine1"),
    links: [
      { href: payloadHref },
      ...(payloadArticleHref ? [{ href: payloadArticleHref }] : []),
      ...content.featuredProjects,
    ],
  });

  return (
    <>
      <JsonLd data={structuredData} />

      {/* Hero */}
      <CSCenteredHero
        kicker={t("hero.kicker")}
        titleLines={[t("hero.titleLine1"), t("hero.titleLine2")]}
        intro={t("hero.intro")}
        primaryAction={{ label: t("hero.primary"), href: contactHref, icon: <CSArrow /> }}
        secondaryAction={{ label: t("hero.secondary"), href: portfolioHref }}
        highlights={content.heroHighlights}
        media={{
          src: "/hero-cms-solutions.png",
          alt: t("hero.imageAlt"),
          width: 1056,
          height: 457,
        }}
      />

      {/* Built for your team */}
      <CSContentSection
        tone="surface"
        titleId="cms-team-title"
        kicker={t("team.kicker")}
        title={t("team.title")}
        intro={content.teamIntro}
        aside={<CSFeatureList items={content.teamFeatures} />}
      />

      {/* CMS development services */}
      <IconCards
        tone="canvas"
        titleId="cms-services-title"
        kicker={t("services.kicker")}
        title={t("services.title")}
        intro={t("services.intro")}
        items={content.services}
      />

      {/* Designed for everyday use */}
      <CSContentSection
        tone="surface"
        titleId="cms-everyday-title"
        kicker={t("everyday.kicker")}
        title={t("everyday.title")}
        intro={t("everyday.intro")}
        media={
          <Image
            src="/content-workspace-cms-solutions.png"
            alt={t("everyday.imageAlt")}
            width={511}
            height={258}
            unoptimized
            className="h-auto w-full max-w-lg"
          />
        }
        aside={<CSFeatureList items={content.everydayGroups} />}
      >
        <CSCallout>{t("everyday.note")}</CSCallout>
      </CSContentSection>

      {/* Traditional or headless CMS */}
      <CSContentSection
        titleId="cms-architecture-title"
        kicker={t("architecture.kicker")}
        title={t("architecture.title")}
        intro={t("architecture.intro")}
      >
        <CSOptionCards items={content.options} />
        <CSComparisonTable
          caption={t("architecture.table.caption")}
          columns={content.comparisonColumns}
          rows={content.comparisonRows}
        />
        <CSCallout>{t("architecture.note")}</CSCallout>
      </CSContentSection>

      {/* Payload CMS and Next.js */}
      <CSContentSection
        tone="inverse"
        titleId="cms-payload-title"
        kicker={t("payload.kicker")}
        title={t("payload.title")}
        intro={content.payloadIntro}
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <CSButton href={payloadHref} variant="secondary" iconRight={<CSArrow />}>
              {t("payload.cta")}
            </CSButton>
            {payloadArticleHref ? (
              <CSRelatedLinks
                label={t("payload.relatedLabel")}
                links={[{ label: t("payload.articleLink"), href: payloadArticleHref }]}
              />
            ) : null}
          </div>
        }
        aside={<CSFlowSteps items={content.payloadFlow} />}
      >
        <CSFeatureList columns={3} items={content.payloadFeatures} />
      </CSContentSection>

      {/* SEO */}
      <CSContentSection
        titleId="cms-seo-title"
        kicker={t("seo.kicker")}
        title={t("seo.title")}
        intro={t("seo.intro")}
      >
        <CSFeatureList columns={3} items={content.seoGroups} />
        <CSInfoCard
          title={t("seo.card.title")}
          paragraphs={content.seoCardParagraphs}
          link={{ label: t("seo.card.link"), href: servicesHref }}
        />
        <CSCallout>{t("seo.note")}</CSCallout>
      </CSContentSection>

      {/* Content-driven experiences */}
      <CSContentSection
        tone="surface"
        titleId="cms-experiences-title"
        kicker={t("experiences.kicker")}
        title={t("experiences.title")}
        intro={t("experiences.intro")}
        actions={
          <CSRelatedLinks
            label={t("experiences.relatedLabel")}
            links={[
              { label: t("experiences.relatedWeb"), href: servicesHref },
              { label: t("experiences.relatedAi"), href: servicesHref },
            ]}
          />
        }
        aside={<CSFeatureList columns={1} iconStyle="inline" items={content.experiences} />}
      />

      {/* Selected work */}
      <LatestProjects
        titleId="cms-work-title"
        kicker={t("work.kicker")}
        title={t("work.title")}
        intro={t("work.intro")}
        projects={content.featuredProjects}
        linkLabel={work("readCaseStudy")}
        viewAll={{ label: t("work.viewAll"), href: portfolioHref }}
      />

      {/* CMS migration */}
      <CSContentSection
        tone="surface"
        titleId="cms-migration-title"
        kicker={t("migration.kicker")}
        title={t("migration.title")}
        intro={content.migrationIntro}
        actions={
          <CSButton href={contactHref} iconRight={<CSArrow />}>
            {t("migration.cta")}
          </CSButton>
        }
        aside={<CSFlowChips framed items={content.migrationFlow} />}
      >
        <CSFeatureList items={content.migrationLists} />
        <CSCallout>{t("migration.note")}</CSCallout>
      </CSContentSection>

      {/* How we work */}
      <CSNumberedCards
        titleId="cms-process-title"
        kicker={t("process.kicker")}
        title={t("process.title")}
        intro={content.processIntro}
        items={content.processSteps}
        columns={5}
        cardStyle="outlined"
      >
        <CSCallout>{t("process.note")}</CSCallout>
      </CSNumberedCards>

      {/* FAQ */}
      <Faq
        titleId="cms-faq-title"
        kicker={t("faq.kicker")}
        title={t("faq.title")}
        items={content.faq}
      />

      {/* Call to action */}
      <CSBannerSection
        align="center"
        showLogo={false}
        kicker={t("cta.kicker")}
        title={t("cta.title")}
        text={t("cta.text")}
        primaryAction={{ label: t("cta.primary"), href: contactHref, icon: <CSArrow /> }}
        secondaryAction={{ label: t("cta.secondary"), href: portfolioHref }}
        note={t("cta.note")}
      />
    </>
  );
}
