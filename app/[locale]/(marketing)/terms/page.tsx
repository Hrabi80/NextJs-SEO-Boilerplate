import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { TermsView } from "./view";

type TermsPageProps = PageProps<"/[locale]/terms">;

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Terms" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return createPageMetadata({
    locale,
    href: "/terms",
    title,
    description,
  });
}

export default function TermsPage({ params }: TermsPageProps) {
  return <TermsView params={params} />;
}
