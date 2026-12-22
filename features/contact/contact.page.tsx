import { getTranslations } from "next-intl/server";
import type { CSContactFormProps } from "@/components/site/ContactForm";
import type { CSFlowStep } from "@/components/site/FlowSteps";
import type { CSDetailListItem } from "@/components/site/listings/detailList";
import { CSDocumentIcon, CSLayersIcon, CSLink, CSSwapIcon } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import { formatNumber } from "@/utils/formatting";
import { contactLimits, type ContactFieldError } from "./contact.validation";
import { ContactField } from "./contact.types";

type FormsTranslations = Awaited<ReturnType<typeof getTranslations<"Forms">>>;
export type ContactFieldErrorMessages = Record<ContactField, Record<ContactFieldError, string>>;

/**
 * Translated message for every field and error code, passed to the form as plain strings so the
 * client needs no translation runtime. Numbers keep Western digits in every locale.
 */
export function getContactFieldErrorMessages(t: FormsTranslations, locale: Locale): ContactFieldErrorMessages {
  const messagesFor = (field: ContactField): Record<ContactFieldError, string> => {
    const limits: { min?: number; max: number } = contactLimits[field];
    return {
      required: t("errors.required"),
      tooShort: limits.min ? t("errors.tooShort", { count: limits.min, min: formatNumber(limits.min, locale) }) : t("errors.invalid"),
      tooLong: t("errors.tooLong", { count: limits.max, max: formatNumber(limits.max, locale) }),
      invalid: field === "email" ? t("errors.invalidEmail") : t("errors.invalid"),
    };
  };
  return { name: messagesFor("name"), email: messagesFor("email"), company: messagesFor("company"), message: messagesFor("message") };
}
const stepIcons = [<CSDocumentIcon key="review" />, <CSSwapIcon key="reply" />, <CSLayersIcon key="approach" />];

/** Maps translations and site configuration into presentation-ready props for the contact page. */
export async function getContactPageContent(locale: Locale) {
  const [t, form, forms] = await Promise.all([
    getTranslations({ locale, namespace: "ContactPage" }),
    getTranslations({ locale, namespace: "ContactForm" }),
    getTranslations({ locale, namespace: "Forms" }),
  ]);
  const { email, address } = siteConfig.contact;

  const details: CSDetailListItem[] = [
    { label: t("email"), value: <CSLink href={`mailto:${email}`} dir="ltr">{email}</CSLink> },
    ...(address ? [{ label: t("location"), value: address }] : []),
    ...(siteConfig.social.linkedin
      ? [{ label: t("linkedin"), value: <CSLink href={siteConfig.social.linkedin} target="_blank" rel="noopener noreferrer">{t("linkedinLabel")}</CSLink> }]
      : []),
  ];

  const steps: CSFlowStep[] = (t.raw("steps") as { title: string; text: string }[]).map((step, index) => ({
    ...step,
    icon: stepIcons[index % stepIcons.length],
  }));

  const formProps: Omit<CSContactFormProps, "locale"> = {
    labels: {
      name: form("name"),
      email: form("email"),
      company: form("company"),
      companyHint: form("companyHint"),
      message: form("message"),
      messageHint: form("messageHint"),
      submit: form("submit"),
      submitting: forms("submitting"),
    },
    placeholders: {
      name: form("namePlaceholder"),
      email: form("emailPlaceholder"),
      company: form("companyPlaceholder"),
      message: form("messagePlaceholder"),
    },
    errorMessages: getContactFieldErrorMessages(forms, locale),
    toasts: {
      success: { title: t("successTitle"), description: t("successDescription") },
      rateLimited: { title: t("rateLimitedTitle"), description: t("rateLimitedDescription", { email }) },
      error: { title: t("errorTitle"), description: t("errorDescription", { email }) },
    },
    privacyNotice: t.rich("privacyNotice", {
      link: (chunks) => <CSLink href={getPathname({ locale, href: "/privacy" })} className="underline">{chunks}</CSLink>,
    }),
  };

  return {
    hero: { kicker: t("kicker"), title: t("title"), intro: t("intro") },
    formSection: { title: t("formTitle"), intro: t("formIntro") },
    form: formProps,
    details: { title: t("detailsTitle"), items: details },
    steps: { title: t("stepsTitle"), items: steps },
  };
}
