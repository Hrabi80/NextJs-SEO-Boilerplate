import type { APIRequestContext } from "@playwright/test";

export type SemanticTarget = {
  path: string;
  locale: string;
};

function decodeXml(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function mapToLocalPath(value: string): string {
  const source = new URL(value);
  return `${source.pathname}${source.search}`;
}

export async function discoverSitemapTargets(
  request: APIRequestContext,
  baseURL: string,
): Promise<SemanticTarget[]> {
  const response = await request.get(new URL("/sitemap.xml", baseURL).toString());
  if (!response.ok()) {
    throw new Error(`Sitemap discovery failed: ${response.status()} ${response.statusText()} at ${response.url()}`);
  }

  const xml = await response.text();
  const rows = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  if (rows.length === 0) {
    throw new Error("Sitemap discovery failed: no <url> entries were found in /sitemap.xml.");
  }

  const targets = new Map<string, SemanticTarget>();
  for (const [, row] of rows) {
    const loc = row.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
    if (!loc) continue;

    const sourceURL = decodeXml(loc.trim());
    const alternates = [...row.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)];
    const locale = alternates.find(([, , href]) => decodeXml(href) === sourceURL)?.[1];
    if (!locale) {
      throw new Error(`Sitemap discovery failed: no matching hreflang alternate for ${sourceURL}.`);
    }

    const path = mapToLocalPath(sourceURL);
    targets.set(path, { path, locale });
  }

  const selectedRoutes = process.env.SEMANTIC_ROUTES?.split(",").map((route) => route.trim()).filter(Boolean);
  if (selectedRoutes?.length) {
    const sitemapByPath = new Map([...targets.values()].map((target) => [target.path, target.locale]));
    const knownLocales = new Set([...targets.values()].map((target) => target.locale));
    const defaultLocale = sitemapByPath.get("/");
    if (!defaultLocale) throw new Error("Sitemap discovery failed: cannot determine the default locale from the home page.");

    return [...new Set(selectedRoutes)].map((route) => {
      const path = route.startsWith("http") ? mapToLocalPath(route) : new URL(route, baseURL).pathname;
      const firstSegment = path.split("/").filter(Boolean)[0];
      const locale = sitemapByPath.get(path) ?? (firstSegment && knownLocales.has(firstSegment) ? firstSegment : defaultLocale);
      return { path, locale };
    });
  }

  return [...targets.values()];
}
