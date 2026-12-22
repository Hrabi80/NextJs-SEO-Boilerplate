import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";
import { siteConfig } from "@/config/site";

type LocalizedHref = Parameters<typeof getPathname>[0]["href"];

/** Resolve a next-intl route and locale to an absolute URL on the canonical origin. */
export function getCanonicalLocalizedUrl(locale: Locale, href: LocalizedHref): string {
  const pathname = getPathname({ locale, href } as Parameters<typeof getPathname>[0]);
  return new URL(pathname, siteConfig.url).toString();
}
