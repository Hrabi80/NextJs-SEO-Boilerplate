import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { AboutView } from "./view";

type AboutPageProps = PageProps<"/[locale]/about">;

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "About" });
  return createPageMetadata({
    locale,
    href: "/about",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default function AboutPage({ params }: AboutPageProps) {
  return <AboutView params={params} />;
}
