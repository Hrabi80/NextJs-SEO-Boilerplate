import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PrivacyView } from "./view";

type PrivacyPageProps = PageProps<"/[locale]/privacy">;

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Privacy" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  return createPageMetadata({
    locale,
    href: "/privacy",
    title,
    description,
  });
}

export default function PrivacyPage({ params }: PrivacyPageProps) {
  return <PrivacyView params={params} />;
}
