import { expect, test } from "@playwright/test";
import { defaultLocale } from "@/lib/locales";
import { siteConfig } from "@/config/site";
import { discoverSitemapTargets } from "./sitemap";

type Reference = { "@id": string };
type GraphNode = {
  "@type": string;
  "@id": string;
  url?: string;
  inLanguage?: string;
  mainEntity?: Reference;
  mainEntityOfPage?: Reference;
  publisher?: Reference;
  provider?: Reference;
  isPartOf?: Reference;
  citation?: string[];
  itemListElement?: { position: number; item?: Reference }[];
};

const website = { "@id": new URL("#website", siteConfig.url).href };
const organization = { "@id": new URL("#organization", siteConfig.url).href };
const pageTypes = new Set(["WebPage", "AboutPage", "ContactPage", "CollectionPage"]);

function visitObjects(value: unknown, visit: (node: Record<string, unknown>) => void) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) visitObjects(item, visit);
    return;
  }
  const node = value as Record<string, unknown>;
  visit(node);
  for (const child of Object.values(node)) visitObjects(child, visit);
}

test("published pages serve a coherent, localized structured-data graph", async ({
  request,
  baseURL,
}) => {
  test.setTimeout(180_000);
  if (!baseURL) throw new Error("Playwright baseURL is missing.");
  const targets = await discoverSitemapTargets(request, baseURL);
  expect(targets.length).toBeGreaterThan(0);
  const definitions = new Map<string, Record<string, unknown>>();
  const references = new Set<string>();

  for (const target of targets) {
    await test.step(target.path, async () => {
      const response = await request.get(target.path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const html = await response.text();
      const blocks = [
        ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      ];
      expect(blocks).toHaveLength(1);
      const json = blocks[0]![1]!;
      expect(json).not.toMatch(/XXXXXXX|\bTODO\b|\[\[siteName\]\]|localhost|contact@example\.com/);
      const payload: { "@context": string; "@graph": GraphNode[] } = JSON.parse(json);
      expect(payload["@context"]).toBe("https://schema.org");

      const nodes = payload["@graph"];
      expect(new Set(nodes.map((node) => node["@id"])).size).toBe(nodes.length);
      const documents = nodes.filter((node) => pageTypes.has(node["@type"]));
      expect(documents).toHaveLength(1);
      const document = documents[0]!;
      const canonical = new URL(target.path, siteConfig.url).href;
      const renderedCanonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      expect(renderedCanonical && new URL(renderedCanonical).href).toBe(canonical);
      expect(document.url).toBe(canonical);
      expect(document["@id"]).toMatch(new RegExp("#(?:webpage|collection)$"));
      expect(document["@id"].split("#")[0]).toBe(canonical);
      expect(document.inLanguage).toBe(target.locale);
      expect(document.isPartOf).toEqual(website);

      for (const node of nodes) {
        if (node["@type"] === "Service" && !node.url) {
          expect(node.provider).toEqual(organization);
          expect(node["@id"]).toContain("#service-");
          expect(document["@type"]).toBe("CollectionPage");
        }
        if (node["@type"] === "Service" && node.url) {
          const defaultHref = [
            ...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g),
          ].find(([, language]) => language === defaultLocale)?.[2];
          expect(defaultHref && new URL(defaultHref).href).toBe(node.url);
          expect(node.provider).toEqual(organization);
          expect(document.mainEntity).toEqual({ "@id": node["@id"] });
          expect(node["@id"]).toBe(`${node.url}#service`);
          if (target.locale === defaultLocale) expect(node.url).toBe(canonical);
        }

        if (node["@type"] === "BlogPosting") {
          expect(node.publisher).toEqual(organization);
          expect(node.mainEntityOfPage).toEqual({ "@id": document["@id"] });
          expect(document.mainEntity).toEqual({ "@id": node["@id"] });
          expect(node.inLanguage).toBe(target.locale);
          expect(node).toHaveProperty("author");
          expect(node).toHaveProperty("articleSection");
          expect(node).toHaveProperty("datePublished");
          for (const citation of node.citation ?? []) {
            expect(html).toContain(`href="${citation.replaceAll("&", "&amp;")}"`);
          }
        }

        if (node["@type"] === "CreativeWork" && node["@id"].endsWith("#case-study")) {
          expect(document.mainEntity).toEqual({ "@id": node["@id"] });
          expect(node.publisher).toEqual(organization);
          expect(nodes.some((work) => work["@id"].endsWith("#project"))).toBe(true);
        }

        if (node["@type"] === "BreadcrumbList" || node["@type"] === "ItemList") {
          expect(node.itemListElement?.map(({ position }) => position)).toEqual(
            node.itemListElement?.map((_, index) => index + 1),
          );
        }
      }

      visitObjects(nodes, (node) => {
        const id = node["@id"];
        if (typeof id !== "string") return;
        expect(new URL(id).protocol).toBe("https:");
        if (!node["@type"]) {
          if (new URL(id).origin === new URL(siteConfig.url).origin) references.add(id);
          return;
        }
        const earlier = definitions.get(id);
        if (earlier) {
          for (const property of [
            "@type",
            "url",
            "provider",
            "creator",
            "sameAs",
            "publisher",
            "contactPoint",
            "logo",
            "isRelatedTo",
          ]) {
            if (earlier[property] !== undefined && node[property] !== undefined) {
              expect(node[property], `${id} ${property}`).toEqual(earlier[property]);
            }
          }
        }
        definitions.set(id, { ...earlier, ...node });
      });
    });
  }

  if (!process.env.SEMANTIC_ROUTES) {
    expect(definitions.get(organization["@id"])?.["@type"]).toBe("Organization");
    expect(definitions.get(website["@id"])?.["@type"]).toBe("WebSite");
    expect([...references].filter((id) => !definitions.has(id))).toEqual([]);
  }
});
