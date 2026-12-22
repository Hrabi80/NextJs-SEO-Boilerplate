import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { getPathname } from "@/i18n/navigation";
import { CSPageHero } from "@/components/heros/defaultHero";
import { CSProjectListSection } from "@/components/site/ProjectListSection";
import { CSBannerSection } from "@/components/site/BannerSection";
import { projects } from "@/data/projects";
import { mapPortfolioProjects } from "@/features/portfolio/project.mapper";
import { JsonLd } from "@/components/seo/JsonLd";
import { createPortfolioCollectionStructuredData } from "@/features/portfolio/structured-data";

/** Server Component: loads localized copy and composes the portfolio page sections. */
export async function RealisationServerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Work" });
  const items = mapPortfolioProjects(projects, locale, t);
  const structuredData = createPortfolioCollectionStructuredData({
    locale,
    title: t("metaTitle"),
    description: t("metaDescription"),
    items,
  });
  const contactHref = getPathname({ locale, href: "/contact" });

  return (
    <>
      <JsonLd data={structuredData} />

      {/* Hero */}
      <CSPageHero
        className="pb-0"
        kicker={t("kicker")}
        title={t("title")}
        intro={t("intro")}
        stats={items.length > 0 ? [
          { value: String(projects.length), label: t("statProducts") },
          { value: "4", label: t("statSectors") },
          { value: "3", label: t("statLanguages") },
        ] : undefined}
      />

      {/* Projects */}
      {items.length > 0 && (
        <CSProjectListSection
          projects={items}
          linkLabel={t("readCaseStudy")}
          placeholder={{ title: t("placeholderTitle"), hint: t("placeholderHint") }}
          prefetch={false}
        />
      )}

      {/* Call to action — both links point to the current language's contact page. */}
      <CSBannerSection
        spacing="sm"
        className="pt-0"
        title={t("bannerTitle")}
        text={t("bannerText")}
        primaryAction={{ label: t("bannerPrimary"), href: contactHref }}
        secondaryAction={{ label: t("bannerSecondary"), href: contactHref }}
      />
    </>
  );
}
