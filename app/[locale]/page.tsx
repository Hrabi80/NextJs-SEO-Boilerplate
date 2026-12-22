import { createPageMetadata } from "@/lib/seo/metadata";
import { LandingView } from "./view";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locales";
import { Metadata } from "next";
export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Landing" });
  return createPageMetadata({
    locale,
    href: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}
export default function Home({ params }: PageProps<"/[locale]">) {
  return <LandingView params={params} />;
}
