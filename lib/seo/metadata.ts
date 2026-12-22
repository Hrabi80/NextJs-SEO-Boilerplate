import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { locales, type Locale } from "@/lib/locales";
import { buildLocalizedAlternates } from "@/lib/seo/alternates";
import { siteConfig } from "@/config/site";

type LocalizedHref = Parameters<typeof getPathname>[0]["href"];
type MetadataImage =
  | string
  | {
      url: string;
      alt?: string;
      width?: number;
      height?: number;
      type?: string;
    };

export const defaultSocialImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: siteConfig.name,
  type: "image/png",
} as const;

export const openGraphLocales: Record<Locale, string> = {
  en: "en_US",
  fr: "fr_FR",
  ar: "ar_TN",
};

export type CreatePageMetadataOptions = {
  locale: Locale;
  href: LocalizedHref;
  /**
   * Per-language hrefs for pages whose params differ by language, such as localized
   * article slugs. Only the listed languages become hreflang alternates. When omitted,
   * `href` is reused for every locale.
   */
  localizedHrefs?: Partial<Record<Locale, LocalizedHref>>;
  title: string;
  description: string;
  image?: MetadataImage;
  type?: "website" | "article";
  index?: boolean;
  follow?: boolean;
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
    section?: string;
  };
  authors?: Metadata["authors"];
  creator?: string;
  publisher?: string;
  twitter?: { site?: string; creator?: string };
};

/** Build localized canonical, hreflang, robots, Open Graph, and Twitter metadata. */
export function createPageMetadata({
  locale,
  href,
  localizedHrefs,
  title,
  description,
  image,
  type = "website",
  index = true,
  follow = true,
  article,
  authors,
  creator,
  publisher,
  twitter,
}: CreatePageMetadataOptions): Metadata {
  const shouldIndex = index;
  const availableLocales = localizedHrefs
    ? locales.filter((language) => localizedHrefs[language] !== undefined)
    : locales;
  const alternates = buildLocalizedAlternates(
    locale,
    (language) =>
      getPathname({
        locale: language,
        href: localizedHrefs?.[language] ?? href,
      } as Parameters<typeof getPathname>[0]),
    availableLocales,
  );
  const images = image ? [image] : [defaultSocialImage];
  const sharedOpenGraph = {
    type,
    siteName: siteConfig.name,
    url: alternates.canonical,
    title,
    description,
    locale: openGraphLocales[locale],
    alternateLocale: availableLocales
      .filter((language) => language !== locale)
      .map((language) => openGraphLocales[language]),
    images,
  };

  return {
    title,
    description,
    alternates,
    robots: shouldIndex
      ? {
          index: true,
          follow,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        }
      : { index: false, follow },
    openGraph: type === "article" ? { ...sharedOpenGraph, ...article } : sharedOpenGraph,
    authors,
    creator,
    publisher,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
      ...twitter,
    },
  };
}
