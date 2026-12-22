import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locales";
import { getCompanyMetadata } from "@/features/company/pages";
import { CareersView } from "./view";

type RouteProps = PageProps<"/[locale]/careers">;

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return getCompanyMetadata(locale, "careers");
}

export default function Page({ params }: RouteProps) {
  return <CareersView params={params} />;
}
