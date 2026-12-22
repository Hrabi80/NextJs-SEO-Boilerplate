import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locales";

/*
 * Render unknown paths entirely during prerendering, before the response starts,
 * so notFound() can still set HTTP 404. A request-time check would run after the
 * Cache Components shell is sent and leave a soft 404 with status 200.
 */
export const ensureStatic = "navigation";

/*
 * This page always calls notFound(), so dev-time Instant Navigation validation can
 * never render it. Opt out of that check; it does not relax `ensureStatic`.
 */
export const instant = false;

/* `navigation` requires one complete parameter set; unknown paths are generated on demand. */
export function generateStaticParams() {
  return [{ rest: ["not-found"] }];
}

export default async function UnknownLocalizedRoute({ params }: PageProps<"/[locale]/[...rest]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  notFound();
}
