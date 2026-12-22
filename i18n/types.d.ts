import type { Locale } from "@/lib/locales";
import type Common from "@/i18n/translations/common/en.json";
import type Landing from "@/i18n/translations/landing/en.json";
import type Work from "@/i18n/translations/work/en.json";
import type About from "@/i18n/translations/about/en.json";
import type CmsSolutions from "@/i18n/translations/cms-solutions/en.json";
import type Company from "@/i18n/translations/company/en.json";
import type Privacy from "@/i18n/translations/privacy/en.json";
import type Terms from "@/i18n/translations/terms/en.json";
import type CookieConsent from "@/i18n/translations/cookies/en.json";
import type Errors from "@/i18n/translations/errors/en.json";
import type Articles from "@/i18n/translations/articles/en.json";
import type Forms from "@/i18n/translations/forms/en.json";
import type ContactForm from "@/i18n/translations/contact-form/en.json";
import type ContactPage from "@/i18n/translations/contact-page/en.json";
import type PayloadCms from "@/i18n/translations/payload-cms/en.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: {
      Common: typeof Common;
      Landing: typeof Landing;
      Work: typeof Work;
      About: typeof About;
      CmsSolutions: typeof CmsSolutions;
      Company: typeof Company;
      Privacy: typeof Privacy;
      Terms: typeof Terms;
      CookieConsent: typeof CookieConsent;
      Errors: typeof Errors;
      Articles: typeof Articles;
      Forms: typeof Forms;
      ContactForm: typeof ContactForm;
      ContactPage: typeof ContactPage;
      PayloadCms: typeof PayloadCms;
    };
  }
}
