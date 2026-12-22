import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CSPageHero } from "@/components/heros/defaultHero";
import { CSContactForm } from "@/components/site/ContactForm";
import { CSToaster } from "@/components/ui/toast";
import { CSFlowSteps } from "@/components/site/FlowSteps";
import { CSFormSection } from "@/components/site/FormSection";
import { CSDetailList } from "@/components/site/listings/detailList";
import { JsonLd } from "@/components/seo/JsonLd";
import { getContactPageContent } from "@/features/contact/contact.page";
import { createContactPageStructuredData } from "@/features/contact/structured-data";
import { isLocale } from "@/lib/locales";

export async function ContactView({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [content, company, common] = await Promise.all([
    getContactPageContent(locale),
    getTranslations({ locale, namespace: "Company" }),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  const structuredData = createContactPageStructuredData({
    locale,
    title: company("pages.contact.metaTitle"),
    description: company("pages.contact.metaDescription"),
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <CSToaster
        labels={{ region: common("notifications"), close: common("dismissNotification") }}
      />

      {/* Introduction */}
      <CSPageHero kicker={content.hero.kicker} title={content.hero.title} intro={content.hero.intro} />

      {/* Contact form, contact details and next steps */}
      <CSFormSection
        titleId="contact-form-title"
        title={content.formSection.title}
        intro={content.formSection.intro}
        spacing="md"
        className="pt-0"
        aside={
          <>
            <CSDetailList title={content.details.title} items={content.details.items} />
            <CSFlowSteps title={content.steps.title} items={content.steps.items} />
          </>
        }
      >
        {/* Always rendered; missing backend configuration is handled when a request is submitted. */}
        <CSContactForm locale={locale} {...content.form} />
      </CSFormSection>
    </>
  );
}
