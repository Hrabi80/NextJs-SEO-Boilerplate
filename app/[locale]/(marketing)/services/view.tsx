import { notFound } from "next/navigation";
import { CompanyPageView } from "@/features/company/pages";
import { isLocale } from "@/lib/locales";

export async function ServicesView({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CompanyPageView locale={locale} page="services" />;
}
