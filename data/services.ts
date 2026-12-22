import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";

/** Stable service identifiers, in display order. */
export const serviceIds = ["software", "web", "seo", "cms", "saas", "ai"] as const;
export type ServiceId = (typeof serviceIds)[number];
export type Service = { id: ServiceId; title: string; text: string };

/** Localized services with their landing-page title and description. */
export async function getServices(locale: Locale): Promise<Service[]> {
  const landing = await getTranslations({ locale, namespace: "Landing" });
  return serviceIds.map((id) => ({
    id,
    title: landing(`services.${id}.title`),
    text: landing(`services.${id}.text`),
  }));
}
