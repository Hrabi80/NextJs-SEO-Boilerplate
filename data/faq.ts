import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";

/** Stable FAQ identifiers, in display order. */
export const faqIds = [] as const;
export type FaqId = (typeof faqIds)[number];
export type FaqEntry = { id: FaqId; question: string; answer: string };

/** Localized landing-page questions and answers. */
export async function getFaqEntries(locale: Locale): Promise<FaqEntry[]> {
  const landing = await getTranslations({ locale, namespace: "Landing" });
  const messages = landing.raw("faq" as Parameters<typeof landing.raw>[0]) as Record<string, Omit<FaqEntry, "id">>;
  return faqIds.map((id) => ({
    id,
    ...messages[id],
  }));
}
