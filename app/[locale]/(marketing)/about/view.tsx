import { Flex } from "@/components/ui/layout";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CSArrow, CSButton, CSCycleIcon, CSText } from "@/components/ui";
import { CSSplitHero } from "@/components/heros/splitHero";
import { CSFlowSteps } from "@/components/site/FlowSteps";
import { CSSplitContentSection } from "@/components/site/SplitContentSection";
import { CSNumberedListCard } from "@/components/site/cards/NumberedListCard";
import { CSHugeCards } from "@/components/site/HugeCards";
import { CSNumberedCards } from "@/components/site/NumberedCards";
import { IconCards } from "@/components/site/IconCards";
import { CSBannerSection } from "@/components/site/BannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPathname } from "@/i18n/navigation";
import { isLocale } from "@/lib/locales";
import { getServices } from "@/data/services";
import { serviceIcons } from "@/data/service-icons";
import { getAboutContent } from "@/features/about/content";
import { createAboutPageStructuredData } from "@/features/about/structured-data";

/** Server Component: composes the localized About page sections. */
export async function AboutView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, content, services] = await Promise.all([
    getTranslations({ locale, namespace: "About" }),
    getAboutContent(locale),
    getServices(locale),
  ]);
  const structuredData = createAboutPageStructuredData({
    locale,
    title: t("metaTitle"),
    description: t("metaDescription"),
  });

  return (
    <>
      <JsonLd data={structuredData} />

      {/* Hero */}
      <CSSplitHero
        kicker={t("hero.kicker")}
        title={t("hero.title")}
        intro={t("hero.intro")}
        aside={<CSFlowSteps title={t("hero.panelTitle")} items={content.flowSteps} />}
      >
        <Flex direction={{ xs: "column", sm: "row" }} align={{ xs: "flex-start", sm: "center" }} gap="md">
          <CSButton href="#approach" iconRight={<CSArrow className="rotate-90" />}>
            {t("hero.cta")}
          </CSButton>
          <CSText size="body-sm" tone="muted">
            {t("hero.note")}
          </CSText>
        </Flex>
      </CSSplitHero>

      {/* Who we are */}
      <CSSplitContentSection
        tone="surface"
        titleId="about-who-title"
        kicker={t("who.kicker")}
        title={t("who.title")}
        paragraphs={content.paragraphs}
        aside={<CSNumberedListCard title={t("who.commitmentsTitle")} items={content.commitments} />}
      />

      {/* What drives us */}
      <CSHugeCards
        titleId="about-drive-title"
        kicker={t("drive.kicker")}
        title={t("drive.title")}
        items={content.statements}
      />

      {/* Core values */}
      <CSNumberedCards
        tone="surface"
        titleId="about-values-title"
        kicker={t("values.kicker")}
        title={t("values.title")}
        featuredItems={content.featuredValues}
        items={content.supportingValues}
      />

      {/* Collaborative approach — target of the hero's "Discover our approach" link */}
      <CSNumberedCards
        id="approach"
        titleId="about-approach-title"
        kicker={t("approach.kicker")}
        title={t("approach.title")}
        intro={t("approach.intro")}
        items={content.approachSteps}
        columns={5}
        marker="solid"
        footnote={{ text: t("approach.loop"), icon: <CSCycleIcon size={18} /> }}
      />

      {/* What we do */}
      <IconCards
        titleId="about-expertise-title"
        kicker={t("expertise.kicker")}
        title={t("expertise.title")}
        intro={t("expertise.intro")}
        items={services.map((service) => ({ ...service, icon: serviceIcons[service.id] }))}
      />

      {/* Call to action */}
      <CSBannerSection
        title={t("banner.title")}
        text={t("banner.text")}
        primaryAction={{
          label: t("banner.primary"),
          href: getPathname({ locale, href: "/contact" }),
        }}
        secondaryAction={{
          label: t("banner.secondary"),
          href: getPathname({ locale, href: "/portfolio" }),
        }}
      />
    </>
  );
}
