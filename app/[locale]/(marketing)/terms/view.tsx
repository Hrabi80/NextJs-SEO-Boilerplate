import { JsonLd } from "@/components/seo/JsonLd";
import { createInformationalPageGraph } from "@/lib/seo/structured-data";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { isLocale } from "@/lib/locales";
import {
  LegalLayout,
  LegalSectionBlock,
  LegalParagraph,
  LegalList,
  LegalSubheading,
  LegalNotice,
  LegalDefinitionRow,
  type LegalSection,
} from "@/components/site/legal/legal-layout";

export async function TermsView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Terms" });

  const sectionKeys = [
    "intro",
    "purpose",
    "services",
    "contracts",
    "ip",
    "portfolio",
    "articles",
    "acceptable",
    "thirdParty",
    "availability",
    "futureWorkspace",
    "confidentiality",
    "liability",
    "governing",
    "changes",
  ] as const;

  const sections: LegalSection[] = sectionKeys.map((key) => ({
    id: key,
    label: t(`sections.${key}`),
  }));

  const raw = t.raw as (key: string) => unknown;
  const serviceItems = Object.values(raw("services.items") as Record<string, string>);
  const prohibited = Object.values(raw("acceptable.prohibited") as Record<string, string>);
  const futureItems = Object.values(raw("futureWorkspace.futureItems") as Record<string, string>);

  return (
    <LegalLayout
      kicker={t("pageKicker")}
      title={t("pageTitle")}
      intro={t("pageIntro")}
      lastUpdated={t("lastUpdated")}
      toc={t("toc")}
      sections={sections}
    >
      <JsonLd data={createInformationalPageGraph(locale, "/terms", t("pageTitle"), t("pageIntro"))} />
      {/* Introduction and Acceptance */}
      <LegalSectionBlock id="intro" title={t("intro.title")}>
        <LegalParagraph>{t("intro.p1", { domain: new URL(siteConfig.url).hostname })}</LegalParagraph>
        <LegalParagraph>{t("intro.p2")}</LegalParagraph>
        <LegalParagraph>{t("intro.p3")}</LegalParagraph>
        <LegalParagraph>{t("intro.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Website Purpose */}
      <LegalSectionBlock id="purpose" title={t("purpose.title")}>
        <LegalParagraph>{t("purpose.p1")}</LegalParagraph>
        <LegalParagraph>{t("purpose.p2")}</LegalParagraph>
        <LegalParagraph>{t("purpose.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Services */}
      <LegalSectionBlock id="services" title={t("services.title")}>
        <LegalParagraph>{t("services.p1")}</LegalParagraph>
        <LegalList items={serviceItems} />
        <LegalParagraph>{t("services.p2")}</LegalParagraph>
        <LegalParagraph>{t("services.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Client Contracts */}
      <LegalSectionBlock id="contracts" title={t("contracts.title")}>
        <LegalParagraph>{t("contracts.p1")}</LegalParagraph>
        <LegalParagraph>{t("contracts.p2")}</LegalParagraph>
        <LegalParagraph>{t("contracts.p3")}</LegalParagraph>
        <LegalParagraph>{t("contracts.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Intellectual Property */}
      <LegalSectionBlock id="ip" title={t("ip.title")}>
        <LegalSubheading>{t("ip.introLabel")}</LegalSubheading>
        <LegalParagraph>{t("ip.p1")}</LegalParagraph>
        <LegalParagraph>{t("ip.p2")}</LegalParagraph>
        <LegalSubheading>{t("ip.clientLabel")}</LegalSubheading>
        <LegalParagraph>{t("ip.p3")}</LegalParagraph>
        <LegalSubheading>{t("ip.thirdPartyLabel")}</LegalSubheading>
        <LegalParagraph>{t("ip.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Portfolio */}
      <LegalSectionBlock id="portfolio" title={t("portfolio.title")}>
        <LegalParagraph>{t("portfolio.p1")}</LegalParagraph>
        <LegalParagraph>{t("portfolio.p2")}</LegalParagraph>
        <LegalParagraph>{t("portfolio.p3")}</LegalParagraph>
        <LegalParagraph>{t("portfolio.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Articles */}
      <LegalSectionBlock id="articles" title={t("articles.title")}>
        <LegalParagraph>{t("articles.p1")}</LegalParagraph>
        <LegalParagraph>{t("articles.p2")}</LegalParagraph>
        <LegalParagraph>{t("articles.p3")}</LegalParagraph>
        <LegalParagraph>{t("articles.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Acceptable Use */}
      <LegalSectionBlock id="acceptable" title={t("acceptable.title")}>
        <LegalParagraph>{t("acceptable.p1")}</LegalParagraph>
        <LegalSubheading>{t("acceptable.prohibitedLabel")}</LegalSubheading>
        <LegalList items={prohibited} />
        <LegalParagraph>{t("acceptable.p2")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Third-Party Links */}
      <LegalSectionBlock id="thirdParty" title={t("thirdParty.title")}>
        <LegalParagraph>{t("thirdParty.p1")}</LegalParagraph>
        <LegalParagraph>{t("thirdParty.p2")}</LegalParagraph>
        <LegalParagraph>{t("thirdParty.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Availability */}
      <LegalSectionBlock id="availability" title={t("availability.title")}>
        <LegalParagraph>{t("availability.p1")}</LegalParagraph>
        <LegalParagraph>{t("availability.p2")}</LegalParagraph>
        <LegalParagraph>{t("availability.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Future Workspace */}
      <LegalSectionBlock id="futureWorkspace" title={t("futureWorkspace.title")}>
        <LegalNotice>{t("futureWorkspace.notice")}</LegalNotice>
        <LegalParagraph>{t("futureWorkspace.p1")}</LegalParagraph>
        <LegalParagraph>{t("futureWorkspace.p2")}</LegalParagraph>
        <LegalList items={futureItems} />
        <LegalParagraph>{t("futureWorkspace.p3")}</LegalParagraph>
        <LegalParagraph>{t("futureWorkspace.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Confidentiality */}
      <LegalSectionBlock id="confidentiality" title={t("confidentiality.title")}>
        <LegalParagraph>{t("confidentiality.p1")}</LegalParagraph>
        <LegalParagraph>{t("confidentiality.p2")}</LegalParagraph>
        <LegalParagraph>{t("confidentiality.p3")}</LegalParagraph>
        <LegalParagraph>{t("confidentiality.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Liability */}
      <LegalSectionBlock id="liability" title={t("liability.title")}>
        <LegalParagraph>{t("liability.p1")}</LegalParagraph>
        <LegalParagraph>{t("liability.p2")}</LegalParagraph>
        <LegalParagraph>{t("liability.p3")}</LegalParagraph>
        <LegalParagraph>{t("liability.p4")}</LegalParagraph>
        <LegalParagraph>{t("liability.p5")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Governing Law */}
      <LegalSectionBlock id="governing" title={t("governing.title")}>
        <LegalParagraph>{t("governing.p1")}</LegalParagraph>
        <LegalParagraph>{t("governing.p2")}</LegalParagraph>
        <LegalParagraph>{t("governing.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Changes and Contact */}
      <LegalSectionBlock id="changes" title={t("changes.title")}>
        <LegalParagraph>{t("changes.p1")}</LegalParagraph>
        <LegalParagraph>{t("changes.p2")}</LegalParagraph>
        <LegalParagraph>{t("changes.p3")}</LegalParagraph>
        <div className="rounded-md border border-line bg-surface px-5 py-4">
          <LegalDefinitionRow label={t("changes.contactLabel")} value={siteConfig.contact.email} />
        </div>
      </LegalSectionBlock>
    </LegalLayout>
  );
}
