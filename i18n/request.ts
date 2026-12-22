import { siteConfig } from "@/config/site";
import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { isLocale } from "@/lib/locales";

/** Resolve shared branding once for both translated messages and raw content arrays. */
function withSiteName<T>(value: T): T {
  if (typeof value === "string") return value.replaceAll("[[siteName]]", () => siteConfig.name) as T;
  if (Array.isArray(value)) return value.map(withSiteName) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, withSiteName(child)])) as T;
  }
  return value;
}

/* Resolve explicit locale overrides or the root URL parameter, then reject unsupported locales. */
export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());
  if (!requested || !isLocale(requested)) notFound();
  const [common, landing, work, about, cmsSolutions, company, privacy, terms, cookies, errors, articles, forms, contactForm, contactPage, payloadCms] = await Promise.all([
    import(`@/i18n/translations/common/${requested}.json`),
    import(`@/i18n/translations/landing/${requested}.json`),
    import(`@/i18n/translations/work/${requested}.json`),
    import(`@/i18n/translations/about/${requested}.json`),
    import(`@/i18n/translations/cms-solutions/${requested}.json`),
    import(`@/i18n/translations/company/${requested}.json`),
    import(`@/i18n/translations/privacy/${requested}.json`),
    import(`@/i18n/translations/terms/${requested}.json`),
    import(`@/i18n/translations/cookies/${requested}.json`),
    import(`@/i18n/translations/errors/${requested}.json`),
    import(`@/i18n/translations/articles/${requested}.json`),
    import(`@/i18n/translations/forms/${requested}.json`),
    import(`@/i18n/translations/contact-form/${requested}.json`),
    import(`@/i18n/translations/contact-page/${requested}.json`),
    import(`@/i18n/translations/payload-cms/${requested}.json`),
  ]);
  return {
    locale: requested,
    messages: withSiteName({
      Common: common.default,
      Landing: landing.default,
      Work: work.default,
      About: about.default,
      CmsSolutions: cmsSolutions.default,
      Company: company.default,
      Privacy: privacy.default,
      Terms: terms.default,
      CookieConsent: cookies.default,
      Errors: errors.default,
      Articles: articles.default,
      Forms: forms.default,
      ContactForm: contactForm.default,
      ContactPage: contactPage.default,
      PayloadCms: payloadCms.default,
    }),
  };
});
