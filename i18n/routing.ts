import { defineRouting } from "next-intl/routing";
import { cookieConfig } from "@/lib/consent/config";
/*
 * declares locales, default,
 * prefix policy and internal-to-public pathname mappings.
 */
export const routing = defineRouting({
  //locales should be always the source of the truth for the app
  locales: ["en", "fr", "ar"],
  defaultLocale: "en",
  /* English is unprefixed; URLs determine the locale without cookies or browser detection. */
  localePrefix: "as-needed",
  localeDetection: false,
  /* Persist explicit language switches through next-intl; URLs still control routing. */
  localeCookie: cookieConfig.locale,
  /* Use page metadata for hreflang links. */
  alternateLinks: false,
  /* English route identifiers map to localized public paths; dynamic slugs stay unchanged. */
  pathnames: {
    "/": "/",
    "/services": { en: "/services", fr: "/services", ar: "/الخدمات" },
    "/about": { en: "/about", fr: "/a-propos", ar: "/من-نحن" },
    "/cms-solutions": { en: "/cms-solutions", fr: "/solutions-cms", ar: "/حلول-إدارة-المحتوى" },
    /* Product names stay in Latin script, as searched; French adds its service keyword. */
    "/payload-cms-nextjs": {
      en: "/payload-cms-nextjs",
      fr: "/developpement-payload-cms-nextjs",
      ar: "/payload-cms-nextjs",
    },
    "/process": { en: "/process", fr: "/methode", ar: "/المنهجية" },
    "/contact": { en: "/contact", fr: "/contact", ar: "/تواصل" },
    "/careers": { en: "/careers", fr: "/carrieres", ar: "/الوظائف" },
    "/portfolio": { en: "/portfolio", fr: "/realisations", ar: "/أعمالنا" },
    "/portfolio/[slug]": {
      en: "/portfolio/[slug]",
      fr: "/realisations/[slug]",
      ar: "/أعمالنا/[slug]",
    },
    "/articles": { en: "/articles", fr: "/articles", ar: "/المقالات" },
    /* Article slugs are localized per translation; see data/articles and docs/articles.md. */
    "/articles/[slug]": {
      en: "/articles/[slug]",
      fr: "/articles/[slug]",
      ar: "/المقالات/[slug]",
    },
    "/privacy": { en: "/privacy", fr: "/confidentialite", ar: "/privacy" },
    "/terms": { en: "/terms", fr: "/conditions-utilisation", ar: "/terms" },
  },
});
