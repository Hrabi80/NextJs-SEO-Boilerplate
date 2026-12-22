import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CSCenteredHero } from "@/components/heros/centeredHero";
import { LatestProjects } from "@/components/site/LatestProjects";
import { IconCards } from "@/components/site/IconCards";
import { NumberedFeatures } from "@/components/site/NumberedFeatures";
import { Faq } from "@/components/site/Faq";
import { getPathname } from "@/i18n/navigation";
import { isLocale } from "@/lib/locales";
import { getServices } from "@/data/services";
import { serviceIcons } from "@/data/service-icons";
import { getFaqEntries } from "@/data/faq";
import { projects } from "@/data/projects";
import { mapPortfolioProjects } from "@/features/portfolio/project.mapper";
import { getPurposeItems } from "@/data/purpose";
import { createHomePageStructuredData } from "@/features/landing/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

/** Number of portfolio projects previewed on the landing page. */
const FEATURED_PROJECT_COUNT = 3;

/** Server Component: composes the localized landing page sections. */
export async function LandingView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [landing, work, services, faqEntries] = await Promise.all([
    getTranslations({ locale, namespace: "Landing" }),
    getTranslations({ locale, namespace: "Work" }),
    getServices(locale),
    getFaqEntries(locale),
  ]);
  const structuredData = createHomePageStructuredData(
    locale,
    landing("metaTitle"),
    landing("metaDescription"),
    services.length > 0,
  );
  const purposeItems = getPurposeItems(landing);

  const contact = getPathname({ locale, href: "/contact" });
  const portfolio = getPathname({ locale, href: "/portfolio" });
  const featuredProjects = mapPortfolioProjects(
    projects.slice(0, FEATURED_PROJECT_COUNT),
    locale,
    work,
  );

  return (
    <>
      <JsonLd data={structuredData} />
      <CSCenteredHero
        kicker={landing("heroKicker")}
        titleLines={[landing("heroTitleLine1"), landing("heroTitleLine2")]}
        intro={landing("heroIntro")}
        primaryAction={{ label: landing("heroPrimaryCta"), href: contact }}
        secondaryAction={{ label: landing("heroSecondaryCta"), href: portfolio }}
        media={{
          src: "/images/landingPage/cs-hero-build-together-v1.svg",
          alt: landing("heroImageAlt"),
          width: 1280,
          height: 760,
        }}
      />

      <LatestProjects
        titleId="landing-work-title"
        kicker={landing("workKicker")}
        title={landing("workTitle")}
        intro={landing("workIntro")}
        projects={featuredProjects}
        linkLabel={work("readCaseStudy")}
        viewAll={{ label: landing("workViewAll"), href: portfolio }}
      />

      <IconCards
        titleId="landing-services-title"
        kicker={landing("servicesKicker")}
        title={landing("servicesTitle")}
        intro={landing("servicesIntro")}
        items={services.map((service) => ({ ...service, icon: serviceIcons[service.id] }))}
      />

      <NumberedFeatures
        titleId="landing-purpose-title"
        kicker={landing("purposeKicker")}
        title={landing("purposeTitle")}
        intro={landing("purposeIntro")}
        items={purposeItems}
      />

      <Faq
        titleId="landing-faq-title"
        kicker={landing("faqKicker")}
        title={landing("faqTitle")}
        items={faqEntries}
      />
    </>
  );
}
