import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locales";
import { getCompanyMetadata } from "@/features/company/pages";
import { ServicesView } from "./view";

type RouteProps = PageProps<"/[locale]/services">;

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return getCompanyMetadata(locale, "services");
}

export default function Page({ params }: RouteProps) {
  return <ServicesView params={params} />;
}
