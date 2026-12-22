import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { RealisationServerPage } from "./view";
type PortfolioPageProps = PageProps<"/[locale]/portfolio">;
export async function generateMetadata({ params }: PortfolioPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Work" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return createPageMetadata({
    locale,
    href: "/portfolio",
    title,
    description,
  });
}

export default function PortfolioPage({ params }: PortfolioPageProps) {
  return <RealisationServerPage params={params} />;
}
