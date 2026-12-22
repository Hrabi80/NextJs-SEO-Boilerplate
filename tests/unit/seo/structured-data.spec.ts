import { siteConfig } from "@/config/site";
import { expect, test } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { createStructuredDataGraph } from "@/lib/seo/structured-data/graph";
import { createArticleSchema } from "@/lib/seo/structured-data/schemas/article";

const id = "https://publisher.test/#test-entity";
const entity = { "@type": "Thing", "@id": id, name: "Example fixture" } as const;

test("graph composition deduplicates equivalent definitions and rejects conflicts", () => {
  expect(
    createStructuredDataGraph([entity, { name: entity.name, "@id": id, "@type": "Thing" }])[
      "@graph"
    ],
  ).toEqual([entity]);
  for (const different of [
    { name: "Different" },
    { url: "https://publisher.test/other" },
    { "@type": "Person" as const },
  ]) {
    expect(() => createStructuredDataGraph([entity, { ...entity, ...different }])).toThrow(
      `Conflicting structured data definitions for ${id}`,
    );
  }
});

test("server-rendered JSON-LD keeps text round-trippable without script injection", () => {
  const name = '</script><script>alert("fixture")</script>';
  const markup = renderToStaticMarkup(
    JsonLd({ data: createStructuredDataGraph([{ ...entity, name }]) }),
  );
  expect(markup.match(/<script\b/g)).toHaveLength(1);
  expect(markup).toContain("\\u003c/script>");
  const json = markup.slice(markup.indexOf(">") + 1, markup.lastIndexOf("</script>"));
  expect(JSON.parse(json)["@graph"][0].name).toBe(name);
});

test("an article omits unknown optional facts in the rendered payload", () => {
  const article = createArticleSchema({
    id,
    url: "https://publisher.test/articles/test-fixture",
    headline: "Test fixture",
    locale: "en",
  });
  const data = JSON.parse(JSON.stringify(article));
  for (const key of ["author", "image", "dateModified", "datePublished", "citation"]) {
    expect(data).not.toHaveProperty(key);
  }
  expect(data.publisher).toEqual({
    "@id": new URL("#organization", siteConfig.url).href,
  });
});
