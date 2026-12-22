import assert from "node:assert/strict";
import test from "node:test";
import { displayPath, formatReport, parseArguments, parseSitemapLocations, resolveInternalLink, summarize } from "./run.mjs";

const base = "http://localhost:3100";
const page = `${base}/fr/realisations`;

test("resolves relative, root-relative and same-page fragment links", () => {
  assert.deepEqual(resolveInternalLink("/about", page, base), { url: `${base}/about`, fragment: "" });
  assert.deepEqual(resolveInternalLink("sample-project", `${page}/`, base), { url: `${base}/fr/realisations/sample-project`, fragment: "" });
  assert.deepEqual(resolveInternalLink("#main-content", page, base), { url: page, fragment: "main-content" });
});

test("normalizes duplicates: fragments are split off and query parameters are sorted", () => {
  const a = resolveInternalLink("/contact?b=2&a=1#form", page, base);
  const b = resolveInternalLink("/contact?a=1&b=2", page, base);
  assert.equal(a.url, b.url);
  assert.equal(a.fragment, "form");
});

test("skips external websites and non-http schemes", () => {
  assert.equal(resolveInternalLink("https://linkedin.com/company/x", page, base), null);
  assert.equal(resolveInternalLink("mailto:contact@example.com", page, base), null);
  assert.equal(resolveInternalLink("tel:+21600000000", page, base), null);
  assert.equal(resolveInternalLink("", page, base), null);
});

test("maps the canonical production origin onto the checked server", () => {
  const resolved = resolveInternalLink("https://example.com/ar/%D8%AA%D9%88%D8%A7%D8%B5%D9%84", page, base, ["https://example.com"]);
  assert.equal(resolved.url, `${base}/ar/%D8%AA%D9%88%D8%A7%D8%B5%D9%84`);
  assert.equal(displayPath(resolved.url), "/ar/تواصل");
});

test("reads sitemap locations with XML entities", () => {
  const xml = "<urlset><url><loc>https://example.com/?a=1&amp;b=2</loc></url><url><loc> https://example.com/fr </loc></url></urlset>";
  assert.deepEqual(parseSitemapLocations(xml), ["https://example.com/?a=1&b=2", "https://example.com/fr"]);
});

test("reports error statuses, missing anchors and their sources; redirects pass", () => {
  const targets = new Map([
    [`${base}/about`, { result: { ok: true, chain: [], finalUrl: `${base}/about` }, sources: new Map([["/", new Set(["nav"])]]), fragments: new Map([["approach", new Set(["/"])], ["missing", new Set(["/"])]]) }],
    [`${base}/en/about`, { result: { ok: true, chain: [`${base}/about`], finalUrl: `${base}/about` }, sources: new Map([["/fr", new Set(["footer"])]]), fragments: new Map() }],
    [`${base}/articles/seo-guide`, { result: { ok: false, reason: "Status: 404", chain: [] }, sources: new Map([["/articles", new Set(["main"])]]), fragments: new Map() }],
  ]);
  const pageAnchors = new Map([[`${base}/about`, new Set(["approach"])]]);
  const summary = summarize({ targets, pageAnchors, invalid: [] });

  assert.deepEqual(summary.failures.map((failure) => [failure.path, failure.reason]), [
    ["/about#missing", "Missing anchor: #missing"],
    ["/articles/seo-guide", "Status: 404"],
  ]);
  assert.equal(summary.passes.find((pass) => pass.path === "/en/about").redirect, "/about");

  const report = formatReport({ ...summary, pagesInspected: 2 });
  assert.match(report, /Status: 404\n  Source: \/articles \(main\)/);
  assert.match(report, /Validation failed: 2 broken links\./);
});

test("parses options and rejects invalid values", () => {
  assert.deepEqual(parseArguments(["--base-url", "https://staging.example/x", "--verbose"]), {
    baseUrl: "https://staging.example", port: 3100, build: false, maxPages: 1000, verbose: true, help: false,
  });
  assert.equal(parseArguments(["--port=4000"]).port, 4000);
  assert.equal(parseArguments(["--", "--build"]).build, true);
  assert.throws(() => parseArguments(["--port", "0"]));
  assert.throws(() => parseArguments(["--unknown"]));
});
