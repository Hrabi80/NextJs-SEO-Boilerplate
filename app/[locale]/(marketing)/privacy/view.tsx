import { JsonLd } from "@/components/seo/JsonLd";
import { createInformationalPageGraph } from "@/lib/seo/structured-data";
import { Stack } from "@/components/ui/layout";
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

export async function PrivacyView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Privacy" });

  const sectionKeys = [
    "intro",
    "controller",
    "collected",
    "purposes",
    "cookies",
    "sharing",
    "transfers",
    "retention",
    "security",
    "rights",
    "thirdParty",
    "futureWorkspace",
    "updates",
  ] as const;

  const sections: LegalSection[] = sectionKeys.map((key) => ({
    id: key,
    label: t(`sections.${key}`),
  }));

  const raw = t.raw as (key: string) => unknown;
  const currentItems = Object.values(raw("collected.current") as Record<string, string>);
  const futureItems = Object.values(raw("collected.future") as Record<string, string>);
  const purposeItems = Object.values(
    raw("purposes.items") as Record<string, { purpose: string; detail: string }>,
  );
  const cookieCategories = Object.values(
    raw("cookies.categories") as Record<string, { name: string; detail: string }>,
  );
  const recipients = Object.values(
    raw("sharing.recipients") as Record<string, { name: string; detail: string }>,
  );
  const retentionItems = Object.values(
    raw("retention.items") as Record<string, { category: string; detail: string }>,
  );
  const securityMeasures = Object.values(raw("security.measures") as Record<string, string>);
  const rightItems = Object.values(raw("rights.rightItems") as Record<string, string>);

  return (
    <LegalLayout
      kicker={t("pageKicker")}
      title={t("pageTitle")}
      intro={t("pageIntro")}
      lastUpdated={t("lastUpdated")}
      toc={t("toc")}
      sections={sections}
    >
      <JsonLd data={createInformationalPageGraph(locale, "/privacy", t("pageTitle"), t("pageIntro"))} />
      {/* Introduction */}
      <LegalSectionBlock id="intro" title={t("intro.title")}>
        <LegalParagraph>{t("intro.p1")}</LegalParagraph>
        <LegalParagraph>{t("intro.p2", { domain: new URL(siteConfig.url).hostname })}</LegalParagraph>
        <LegalParagraph>{t("intro.p3")}</LegalParagraph>
        <LegalParagraph>{t("intro.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Data Controller */}
      <LegalSectionBlock id="controller" title={t("controller.title")}>
        <LegalParagraph>{t("controller.p1")}</LegalParagraph>
        <Stack gap="xs" className="rounded-md border border-line bg-surface px-5 py-4">
          <LegalDefinitionRow
            label={t("controller.entityLabel")}
            value={t("controller.entityValue")}
          />
          {siteConfig.contact.address && (
            <LegalDefinitionRow
              label={t("controller.addressLabel")}
              value={siteConfig.contact.address}
            />
          )}
          <LegalDefinitionRow
            label={t("controller.emailLabel")}
            value={siteConfig.contact.email}
          />
        </Stack>
        <LegalParagraph>{t("controller.p2")}</LegalParagraph>
        <LegalParagraph>{t("controller.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Personal Information Collected */}
      <LegalSectionBlock id="collected" title={t("collected.title")}>
        <LegalSubheading>{t("collected.currentLabel")}</LegalSubheading>
        <LegalList items={currentItems} />
        <LegalSubheading>{t("collected.futureLabel")}</LegalSubheading>
        <LegalParagraph>{t("collected.futureIntro")}</LegalParagraph>
        <LegalList items={futureItems} />
      </LegalSectionBlock>

      {/* Purposes and Legal Bases */}
      <LegalSectionBlock id="purposes" title={t("purposes.title")}>
        <LegalParagraph>{t("purposes.intro")}</LegalParagraph>
        <Stack gap={20}>
          {purposeItems.map((item, i) => (
            <div key={i} className="border-s-2 border-brand-subtle ps-4">
              <p className="text-label-lg text-fg">{item.purpose}</p>
              <LegalParagraph className="mt-1">{item.detail}</LegalParagraph>
            </div>
          ))}
        </Stack>
      </LegalSectionBlock>

      {/* Cookies */}
      <LegalSectionBlock id="cookies" title={t("cookies.title")}>
        <LegalParagraph>{t("cookies.p1")}</LegalParagraph>
        <LegalSubheading>{t("cookies.categoriesLabel")}</LegalSubheading>
        <Stack>
          {cookieCategories.map((cat, i) => (
            <div key={i}>
              <p className="text-label-lg text-fg">{cat.name}</p>
              <LegalParagraph className="mt-1">{cat.detail}</LegalParagraph>
            </div>
          ))}
        </Stack>
        <LegalSubheading>{t("cookies.consentLabel")}</LegalSubheading>
        <LegalParagraph>{t("cookies.p2")}</LegalParagraph>
        <LegalParagraph>{t("cookies.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Data Sharing */}
      <LegalSectionBlock id="sharing" title={t("sharing.title")}>
        <LegalParagraph>{t("sharing.p1")}</LegalParagraph>
        <LegalSubheading>{t("sharing.recipientsLabel")}</LegalSubheading>
        <Stack>
          {recipients.map((rec, i) => (
            <div key={i}>
              <p className="text-label-lg text-fg">{rec.name}</p>
              <LegalParagraph className="mt-1">{rec.detail}</LegalParagraph>
            </div>
          ))}
        </Stack>
        <LegalParagraph>{t("sharing.p2")}</LegalParagraph>
        <LegalParagraph>{t("sharing.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* International Transfers */}
      <LegalSectionBlock id="transfers" title={t("transfers.title")}>
        <LegalParagraph>{t("transfers.p1")}</LegalParagraph>
        <LegalParagraph>{t("transfers.p2")}</LegalParagraph>
        <LegalParagraph>{t("transfers.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Data Retention */}
      <LegalSectionBlock id="retention" title={t("retention.title")}>
        <LegalParagraph>{t("retention.p1")}</LegalParagraph>
        <LegalSubheading>{t("retention.itemsLabel")}</LegalSubheading>
        <Stack>
          {retentionItems.map((item, i) => (
            <div key={i}>
              <p className="text-label-lg text-fg">{item.category}</p>
              <LegalParagraph className="mt-1">{item.detail}</LegalParagraph>
            </div>
          ))}
        </Stack>
        <LegalParagraph>{t("retention.p2")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Security */}
      <LegalSectionBlock id="security" title={t("security.title")}>
        <LegalParagraph>{t("security.p1")}</LegalParagraph>
        <LegalSubheading>{t("security.measuresLabel")}</LegalSubheading>
        <LegalList items={securityMeasures} />
        <LegalParagraph>{t("security.p2")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Individual Rights */}
      <LegalSectionBlock id="rights" title={t("rights.title")}>
        <LegalParagraph>{t("rights.p1")}</LegalParagraph>
        <LegalParagraph>{t("rights.p2")}</LegalParagraph>
        <LegalSubheading>{t("rights.rightsLabel")}</LegalSubheading>
        <LegalList items={rightItems} />
        <LegalParagraph>{t("rights.p3")}</LegalParagraph>
        <LegalParagraph>{t("rights.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Third-Party Websites */}
      <LegalSectionBlock id="thirdParty" title={t("thirdParty.title")}>
        <LegalParagraph>{t("thirdParty.p1")}</LegalParagraph>
        <LegalParagraph>{t("thirdParty.p2")}</LegalParagraph>
        <LegalParagraph>{t("thirdParty.p3")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Future Workspace */}
      <LegalSectionBlock id="futureWorkspace" title={t("futureWorkspace.title")}>
        <LegalNotice>{t("futureWorkspace.notice")}</LegalNotice>
        <LegalParagraph>{t("futureWorkspace.p1")}</LegalParagraph>
        <LegalParagraph>{t("futureWorkspace.p2")}</LegalParagraph>
        <LegalParagraph>{t("futureWorkspace.p3")}</LegalParagraph>
        <LegalParagraph>{t("futureWorkspace.p4")}</LegalParagraph>
      </LegalSectionBlock>

      {/* Policy Updates */}
      <LegalSectionBlock id="updates" title={t("updates.title")}>
        <LegalParagraph>{t("updates.p1")}</LegalParagraph>
        <LegalParagraph>{t("updates.p2")}</LegalParagraph>
        <LegalParagraph>{t("updates.p3")}</LegalParagraph>
      </LegalSectionBlock>
    </LegalLayout>
  );
}
