import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { isLocale, locales } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  findArticleBySlug,
  findArticleBySlugInAnyLocale,
  getLocalizedArticleHrefs,
  listArticles,
} from "@/features/articles/services/catalog";
import { articlePath } from "@/features/articles/services/utils/paths";
import { getArticleAuthorName } from "@/features/articles/article.mapper";
import { ArticleDetailView } from "./view";

type ArticlePageProps = PageProps<"/[locale]/articles/[slug]">;

/*
 * Resolve unknown slugs while prerendering, before the response starts, so invalid
 * articles return HTTP 404 and language-switch redirects keep their status codes.
 */
export const ensureStatic = "navigation";

/*
 * Prerender every article slug of every language under each locale: this locale's own
 * slugs render the article, the other languages' slugs render the language-switch
 * redirect. Static redirects are served from the build output with a single Location
 * header, which on-demand rendered redirects do not guarantee.
 */
export function generateStaticParams() {
  const slugs = new Set(
    locales.flatMap((language) => listArticles(language).map(({ translation }) => translation.slug)),
  );
  /* `navigation` requires at least one parameter set; a placeholder renders the 404 page. */
  return slugs.size > 0 ? [...slugs].map((slug) => ({ slug })) : [{ slug: "not-found" }];
}

async function resolveArticle(params: ArticlePageProps["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const entry = findArticleBySlug(locale, slug);
  if (entry) return entry;

  /*
   * The language switcher keeps the previous language's slug. Send the visitor to this
   * article's translation, or to this language's listing when it is not translated yet.
   */
  const article = findArticleBySlugInAnyLocale(slug);
  if (!article) notFound();
  const translation = article.translations[locale];
  if (translation) permanentRedirect(getPathname({ locale, href: articlePath(translation.slug) }));
  redirect(getPathname({ locale, href: "/articles" }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  /*
   * Only the page redirects or returns 404. Redirecting here as well would send the
   * Location header twice on the first, uncached render.
   */
  const { locale: routeLocale, slug } = await params;
  const entry = isLocale(routeLocale) ? findArticleBySlug(routeLocale, slug) : null;
  if (!entry) return {};
  const { article, translation, locale } = entry;
  const t = await getTranslations({ locale, namespace: "Articles" });
  const { coverImage } = article;
  return createPageMetadata({
    locale,
    href: articlePath(translation.slug),
    localizedHrefs: getLocalizedArticleHrefs(article),
    title: translation.seo?.title ?? translation.title,
    description: translation.seo?.description ?? translation.description,
    /* Social platforms do not render SVG previews; fall back to the default image. */
    image: coverImage.src.endsWith(".svg")
      ? undefined
      : { url: coverImage.src, width: coverImage.width, height: coverImage.height, alt: translation.coverAlt },
    type: "article",
    article: {
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [getArticleAuthorName(article, t)],
      section: t(`categories.${article.category}`),
    },
    index: true,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const entry = await resolveArticle(params);
  return <ArticleDetailView entry={entry} />;
}
