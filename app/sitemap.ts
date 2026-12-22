import { articles } from "@/data/articles";
import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { locales, type Locale } from "@/lib/locales";
import { buildLocalizedAlternates } from "@/lib/seo/alternates";
import { getCanonicalLocalizedUrl } from "@/lib/seo/urls";
import { getLocalizedArticleHrefs } from "@/features/articles/services/catalog";

type SitemapHref =
  | "/"
  | "/services"
  | "/about"
  | "/cms-solutions"
  | "/payload-cms-nextjs"
  | "/process"
  | "/contact"
  | "/portfolio"
  | "/privacy"
  | "/terms"
  | "/articles"
  | { pathname: "/portfolio/[slug]"; params: { slug: string } };

/* Create one sitemap row for each available language of this page.
  @output:
   { url: "https://example.com/fr/realisations", alternates: { languages: { fr: "https://example.com/fr/realisations", en: "https://example.com/portfolio", "x-default": "https://example.com/portfolio" } } }
*/
function localizedEntries(href: SitemapHref): MetadataRoute.Sitemap {
  return locales.map((locale) => {
    const alternates = buildLocalizedAlternates(locale, (language) =>
      getCanonicalLocalizedUrl(language, href),
    );
    return {
      url: alternates.canonical,
      alternates: { languages: alternates.languages },
    };
  });
}

/* One row per available article translation; slugs differ by language. */
function articleEntries(): MetadataRoute.Sitemap {
  return articles.flatMap((article) => {
    const hrefs = getLocalizedArticleHrefs(article);
    const available = locales.filter((locale) => hrefs[locale]);
    return available.map((locale) => {
      const alternates = buildLocalizedAlternates(
        locale,
        (language: Locale) => getCanonicalLocalizedUrl(language, hrefs[language]!),
        available,
      );
      return {
        url: alternates.canonical,
        lastModified: article.updatedAt ?? article.publishedAt,
        alternates: { languages: alternates.languages },
      };
    });
  });
}

// List the published static pages, then add one detail page per project slug.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: readonly SitemapHref[] = [
    "/",
    "/services",
    "/about",
    "/cms-solutions",
    "/payload-cms-nextjs",
    "/process",
    "/contact",
    "/portfolio",
    "/privacy",
    "/terms",
    "/articles",
  ];
  return [
    // Each route expands to localized entries; flatMap combines them into one list.
    ...staticRoutes.flatMap(localizedEntries),
    ...projects.flatMap(({ slug }) =>
      localizedEntries({ pathname: "/portfolio/[slug]", params: { slug } }),
    ),
    ...articleEntries(),
  ];
}
