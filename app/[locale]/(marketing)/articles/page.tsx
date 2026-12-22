import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { ArticlesView } from "./view";

type ArticlesPageProps = PageProps<"/[locale]/articles">;

export async function generateMetadata({ params }: ArticlesPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Articles" });
  return createPageMetadata({
    locale,
    href: "/articles",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function ArticlesPage({ params }: ArticlesPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ArticlesView locale={locale} />;
}
