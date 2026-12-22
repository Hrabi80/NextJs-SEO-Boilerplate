import { JsonLd } from "@/components/seo/JsonLd";
import { createServicesIndexGraph } from "./structured-data";
import { createInformationalPageGraph } from "@/lib/seo/structured-data";
import { Grid, Group } from "@/components/ui/layout";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CSButton, CSHeading, CSSection } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getServices } from "@/data/services";

export const companyPageIds = ["services", "process", "contact", "careers"] as const;
export type CompanyPageId = (typeof companyPageIds)[number];

type PageContent = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
};

function getContent(t: Awaited<ReturnType<typeof getTranslations>>, page: CompanyPageId) {
  return t.raw(`pages.${page}`) as PageContent;
}

export async function getCompanyMetadata(locale: Locale, page: CompanyPageId) {
  const t = await getTranslations({ locale, namespace: "Company" });
  const content = getContent(t, page);
  return createPageMetadata({
    locale,
    href: `/${page}` as `/${CompanyPageId}`,
    title: content.metaTitle,
    description: content.metaDescription,
    index: page !== "careers",
  });
}

export async function CompanyPageView({ locale, page }: { locale: Locale; page: CompanyPageId }) {
  const t = await getTranslations({ locale, namespace: "Company" });
  const content = getContent(t, page);
  const services = page === "services" ? await getServices(locale) : [];
  if (!content?.title || !content?.sections?.length) notFound();

  const contactHref = getPathname({ locale, href: "/contact" });
  const portfolioHref = getPathname({ locale, href: "/portfolio" });
  return (
    <>
      {page === "services" && (
        <JsonLd data={createServicesIndexGraph(locale, content.metaTitle, content.metaDescription, t("serviceListTitle"), services)} />
      )}
      {page === "process" && (
        <JsonLd data={createInformationalPageGraph(locale, "/process", content.metaTitle, content.metaDescription)} />
      )}
      <CSSection spacing="md">
        <Container size="md">
          <header className="max-w-3xl">
            <CSHeading as="h1" size="display-md">{content.title}</CSHeading>
            <p className="mt-6 max-w-2xl text-body-lg text-fg-muted">{content.intro}</p>
          </header>
          <Grid
            columns={2}
            gap={{ xs: "var(--cs-space-10)", md: "var(--cs-space-12)" }}
            className="mt-16 border-t border-line pt-10"
          >
            {content.sections.map((section) => (
              <Grid.Col component="section" key={section.title} span={{ md: 1 }} className="max-w-xl">
                <CSHeading as="h2" size="h3">{section.title}</CSHeading>
                <p className="mt-3 text-body text-fg-muted">{section.text}</p>
              </Grid.Col>
            ))}
          </Grid>
          {services.length > 0 && (
            <section className="mt-16 border-t border-line pt-10" aria-labelledby="service-list-title">
              <CSHeading id="service-list-title" as="h2" size="h2">
                {t("serviceListTitle")}
              </CSHeading>
              <Grid component="ul" gap="xl" className="mt-8">
                {services.map((service) => (
                  <Grid.Col key={service.id} component="li" span={{ sm: 6, lg: 4 }}>
                    <CSHeading as="h3" size="h4">{service.title}</CSHeading>
                    <p className="mt-3 text-body-sm text-fg-muted">{service.text}</p>
                  </Grid.Col>
                ))}
              </Grid>
            </section>
          )}
          {page !== "careers" && (
            <Group align="stretch" gap="sm" className="mt-12">
              <CSButton href={contactHref}>{t("actions.contact")}</CSButton>
              {page === "services" && (
                <CSButton href={portfolioHref} variant="outlined">
                  {t("actions.work")}
                </CSButton>
              )}
            </Group>
          )}
        </Container>
      </CSSection>
    </>
  );
}
