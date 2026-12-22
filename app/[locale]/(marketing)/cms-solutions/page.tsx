import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { CmsSolutionsView } from "./view";

type CmsSolutionsPageProps = PageProps<"/[locale]/cms-solutions">;

export async function generateMetadata({ params }: CmsSolutionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "CmsSolutions" });
  return createPageMetadata({
    locale,
    href: "/cms-solutions",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default function CmsSolutionsPage({ params }: CmsSolutionsPageProps) {
  return <CmsSolutionsView params={params} />;
}
