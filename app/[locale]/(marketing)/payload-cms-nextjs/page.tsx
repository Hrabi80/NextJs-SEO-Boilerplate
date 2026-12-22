import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locales";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PayloadCmsView } from "./view";

type PayloadCmsPageProps = PageProps<"/[locale]/payload-cms-nextjs">;

export async function generateMetadata({ params }: PayloadCmsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "PayloadCms" });
  return createPageMetadata({
    locale,
    href: "/payload-cms-nextjs",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default function PayloadCmsPage({ params }: PayloadCmsPageProps) {
  return <PayloadCmsView params={params} />;
}
