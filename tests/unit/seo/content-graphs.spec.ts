import { nextImports } from "./next-imports";
import { expect, test } from "@playwright/test";
import { siteConfig } from "@/config/site";
import {
  createArticleDetailStructuredData,
  createArticlesCollectionStructuredData,
} from "@/features/articles/structured-data";
import {
  createPortfolioCollectionStructuredData,
  createPortfolioDetailStructuredData,
} from "@/features/portfolio/structured-data";
import { createCommercialPageGraph } from "@/features/service-pages/structured-data";
import { createServicesIndexGraph } from "@/features/company/structured-data";
import { createOrganizationSchema, organizationId } from "@/lib/seo/structured-data";
import type { ArticleDefinition, ArticleTranslation } from "@/types/article";
import type { ProjectDefinition } from "@/types/project";

nextImports.deregister();

const source = { type: "link", text: "Source", href: "https://library.test/paper" } as const;
const translation: ArticleTranslation = {
  slug: "guide",
  title: "Un guide",
  description: "Présentation du CMS",
  coverAlt: "Éditeur",
  faq: [],
  content: [
    { type: "list", items: [[{ ...source, href: "https://other.test/" }]] },
    { type: "heading", level: 2, text: "Sources", purpose: "references" },
    {
      type: "list",
      items: [
        [
          source,
          source,
          { ...source, href: { route: "/contact" } },
          { ...source, href: siteConfig.url },
          { ...source, href: "mailto:author@library.test" },
        ],
      ],
    },
    { type: "heading", level: 2, text: "Conclusion" },
    { type: "list", items: [[{ ...source, href: "https://unrelated.test/" }]] },
  ],
};
const article: ArticleDefinition = {
  id: "guide",
  category: "cms",
  publishedAt: "2026-01-01",
  author: { type: "person", name: "Test Author", url: "https://author.test/" },
  coverImage: { src: "/guide.jpg", width: 1280, height: 800 },
  translations: { fr: translation },
  topics: { about: ["cms"], mentions: ["nextjs"] },
};

test("published editions share their visible category, cover and curated citations with the graph", () => {
  const graph = createArticleDetailStructuredData({
    locale: "fr",
    article,
    translation,
    listingLabel: "Articles",
    section: "Gestion de contenu",
  });
  const url = new URL("/fr/articles/guide", siteConfig.url).href;
  const image = new URL("/guide.jpg", siteConfig.url).href;
  const [page, breadcrumb, posting, cover] = JSON.parse(JSON.stringify(graph["@graph"]));
  expect(page).toMatchObject({
    url,
    mainEntity: { "@id": url + "#article" },
    primaryImageOfPage: { "@id": image },
  });
  expect(breadcrumb.itemListElement[1]).toEqual({
    "@type": "ListItem",
    name: translation.title,
    position: 2,
  });
  expect(posting).toMatchObject({
    "@type": "BlogPosting",
    articleSection: "Gestion de contenu",
    author: { "@type": "Person", name: "Test Author" },
    citation: [source.href],
    image: { "@id": image },
    mainEntityOfPage: { "@id": url + "#webpage" },
    publisher: { "@id": organizationId },
    datePublished: article.publishedAt,
  });
  expect(posting).not.toHaveProperty("dateModified");
  expect(cover).toMatchObject({ "@id": image, width: { value: 1280 }, height: { value: 800 } });
  expect(graph["@graph"]).toContainEqual(
    expect.objectContaining({
      "@id": posting.about[0]["@id"],
      name: "Système de gestion de contenu",
    }),
  );
  expect(graph["@graph"]).toContainEqual(
    expect.objectContaining({ "@id": posting.mentions[0]["@id"], name: "Next.js" }),
  );
});

test("empty collections omit phantom lists and populated listings keep display order", () => {
  const page = { locale: "fr", title: "Index", description: "Liste" } as const;
  for (const graph of [
    createArticlesCollectionStructuredData({ ...page, articles: [] }),
    createPortfolioCollectionStructuredData({ ...page, items: [] }),
    createServicesIndexGraph("fr", "Index", "Liste", "Catalogue", []),
  ]) {
    expect(graph["@graph"]).toHaveLength(1);
    expect(JSON.stringify(graph)).not.toContain("mainEntity");
  }
  const listing = createArticlesCollectionStructuredData({
    ...page,
    articles: [{ translation }, { translation: { ...translation, slug: "autre", title: "Autre" } }],
  });
  expect(listing["@graph"][1]).toMatchObject({
    numberOfItems: 2,
    itemListElement: [
      {
        position: 1,
        name: "Un guide",
        item: { "@id": new URL("/fr/articles/guide#webpage", siteConfig.url).href },
      },
      { position: 2, name: "Autre" },
    ],
  });
});

test("translated service pages share an offering, while standalone cards have no guessed URL", () => {
  const options = {
    href: "/cms-solutions",
    serviceName: "CMS",
    title: "CMS",
    description: "CMS",
  } as const;
  const [en, fr] = (["en", "fr"] as const).map(
    (locale) => createCommercialPageGraph({ ...options, locale })["@graph"],
  );
  const serviceId = new URL("/cms-solutions#service", siteConfig.url).href;
  expect(en[0]).not.toEqual(fr[0]);
  expect(en[1]).toEqual(fr[1]);
  expect(fr[1]).toMatchObject({ "@id": serviceId, provider: { "@id": organizationId } });
  const catalog = createServicesIndexGraph("fr", "Services", "Offres", "Catalogue", [
    { id: "cms", title: "CMS", text: "CMS" },
    { id: "web", title: "Web", text: "Web" },
  ]);
  const [, offers, web] = JSON.parse(JSON.stringify(catalog["@graph"]));
  expect(
    offers.itemListElement.map((offer: { itemOffered: unknown }) => offer.itemOffered),
  ).toEqual([{ "@id": serviceId }, { "@id": web["@id"] }]);
  expect(web).not.toHaveProperty("url");
});

test("case studies never imply an unverified client identity or authorship", () => {
  const project: ProjectDefinition = {
    key: "sample",
    slug: "sample",
    siteUrl: "https://client.test/",
    engagements: [],
    illustration: "/cover.png",
    screenshots: { overview: "/a.jpg", detail: "/b.jpg" },
  };
  const options = {
    project,
    portfolioLabel: "Work",
    name: "Sample",
    caseStudy: { headline: "The story", intro: "Overview", approach: "Delivery" },
    related: [],
  };
  const en = createPortfolioDetailStructuredData({ ...options, locale: "en" });
  const fr = createPortfolioDetailStructuredData({
    ...options,
    locale: "fr",
    project: {
      ...project,
      verifiedClient: true,
      createdByPublisher: true,
      deliveryType: "WebSite",
      topics: ["cms"],
      relatedServices: ["cms"],
    },
  });
  const [, , story, work] = JSON.parse(JSON.stringify(en["@graph"]));
  expect(work).not.toHaveProperty("creator");
  expect(work).not.toHaveProperty("url");
  expect(story.about).toEqual([{ "@id": work["@id"] }]);
  expect(fr["@graph"][2]).toMatchObject({
    "@id": new URL("/fr/realisations/sample#case-study", siteConfig.url).href,
    inLanguage: "fr",
  });
  expect(fr["@graph"][2]).not.toMatchObject({ "@id": story["@id"] });
  expect(fr["@graph"][3]).toMatchObject({
    "@type": "WebSite",
    "@id": work["@id"],
    creator: { "@id": organizationId },
  });
  expect(fr["@graph"][4]).toMatchObject({ "@type": "Organization", url: project.siteUrl });
});

test("only configured organization facts enter the graph", () => {
  const channels = {
    contact: { email: "contact@example.com", phone: "", address: "", languages: ["fr"] },
    social: { linkedin: "", facebook: "", instagram: "", github: "" },
    logo: { light: "", dark: "", width: undefined, height: undefined },
  };
  const bare = JSON.parse(JSON.stringify(createOrganizationSchema({}, channels)));
  expect(bare).toEqual({
    "@type": "Organization",
    "@id": organizationId,
    name: siteConfig.name,
    url: siteConfig.url,
  });
  const configured = createOrganizationSchema(
    {},
    {
      contact: { ...channels.contact, email: "hello@publisher.test" },
      social: { ...channels.social, linkedin: "https://social.test/profile", facebook: "invalid" },
      logo: { ...channels.logo, light: "/logo.png", width: 240, height: 120 },
    },
  );
  expect(configured).toMatchObject({
    contactPoint: { email: "hello@publisher.test", availableLanguage: ["fr"] },
    sameAs: ["https://social.test/profile"],
    logo: {
      contentUrl: new URL("/logo.png", siteConfig.url).href,
      width: { value: 240 },
      height: { value: 120 },
    },
  });
});
