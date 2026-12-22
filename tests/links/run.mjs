#!/usr/bin/env node

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const buildIdPath = join(projectRoot, ".next", "BUILD_ID");
const maxRedirects = 5;
const skippedSchemes = new Set(["mailto:", "tel:", "sms:", "javascript:", "data:", "blob:"]);
/* Fragments browsers resolve without a matching element. */
const builtInFragments = new Set(["top"]);

function usage() {
  return `Usage: pnpm check:links [-- options]

Crawls the production build from /sitemap.xml and the home page, follows every
internal link, and fails when a link target returns an error status, loops on
redirects, or points to a missing #anchor. External websites are not checked.

Options:
  --base-url <url>    Check an already running production server; do not manage it
  --port <port>       Port for the managed local server (default: 3100)
  --build             Run the production build before checking
  --max-pages <n>     Stop crawling after n pages (default: 1000)
  --verbose           Also print every valid link and redirect
  --help              Show this help

Examples:
  pnpm check:links
  pnpm check:links -- --build
  pnpm check:links -- --base-url https://staging.example
`;
}

export function parseArguments(args) {
  const options = { baseUrl: null, port: 3100, build: false, maxPages: 1000, verbose: false, help: false };
  for (let index = 0; index < args.length; index += 1) {
    /* pnpm forwards the `--` separator from `pnpm check:links -- --build`. */
    if (args[index] === "--") continue;
    const [name, inline] = args[index].split(/=(.*)/s, 2);
    const readValue = () => {
      if (inline !== undefined) return inline;
      const value = args[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`${name} requires a value.`);
      index += 1;
      return value;
    };
    if (name === "--base-url") options.baseUrl = new URL(readValue()).origin;
    else if (name === "--port") options.port = Number(readValue());
    else if (name === "--max-pages") options.maxPages = Number(readValue());
    else if (name === "--build") options.build = true;
    else if (name === "--verbose") options.verbose = true;
    else if (name === "--help" || name === "-h") options.help = true;
    else throw new Error(`Unknown option ${args[index]}. Run with --help for usage.`);
  }
  if (!Number.isInteger(options.port) || options.port < 1 || options.port > 65535) {
    throw new Error("--port must be an integer from 1 through 65535.");
  }
  if (!Number.isInteger(options.maxPages) || options.maxPages < 1) {
    throw new Error("--max-pages must be a positive integer.");
  }
  return options;
}

/**
 * Resolve a raw href found on `pageUrl`. Returns null for links outside V1 scope
 * (other schemes, external origins). Origins in `aliases` (for example the canonical
 * production domain used by hreflang links) are rewritten onto `baseUrl`.
 */
export function resolveInternalLink(href, pageUrl, baseUrl, aliases = []) {
  const raw = href?.trim();
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw, pageUrl);
  } catch {
    return { invalid: true, href: raw };
  }
  if (skippedSchemes.has(url.protocol)) return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const base = new URL(baseUrl);
  if (url.origin !== base.origin) {
    if (!aliases.includes(url.origin)) return null;
    url = new URL(`${url.pathname}${url.search}${url.hash}`, base);
  }

  const fragment = url.hash ? safeDecode(url.hash.slice(1)) : "";
  url.hash = "";
  url.searchParams.sort();
  return { url: url.toString(), fragment };
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Human-readable path for reports: decoded so Arabic slugs stay legible. */
export function displayPath(url, fragment = "") {
  const parsed = new URL(url);
  return `${safeDecode(parsed.pathname)}${safeDecode(parsed.search)}${fragment ? `#${fragment}` : ""}`;
}

export function parseSitemapLocations(xml) {
  return [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map(([, loc]) =>
    loc.trim().replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&apos;", "'"),
  );
}

/* Check one URL without rendering it, following redirects by hand so loops and chains are visible. */
async function checkUrl(request, url) {
  const chain = [];
  let current = url;
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    let response;
    try {
      response = await request.get(current, { maxRedirects: 0, failOnStatusCode: false, timeout: 30_000 });
    } catch (error) {
      return { ok: false, status: null, reason: `Request failed: ${error.message.split("\n")[0]}`, finalUrl: current, chain };
    }
    const status = response.status();
    /* Read the first Location header: duplicates are joined with ", " by headers(). */
    const location = response.headersArray().find(({ name }) => name.toLowerCase() === "location")?.value;
    const contentType = response.headers()["content-type"] ?? "";
    await response.dispose();
    if (status >= 300 && status < 400 && location) {
      const next = new URL(location, current).toString();
      if (chain.includes(next) || next === url) {
        return { ok: false, status, reason: "Redirect loop", finalUrl: next, chain: [...chain, next] };
      }
      chain.push(next);
      current = next;
      continue;
    }
    return { ok: status < 400, status, reason: status < 400 ? null : `Status: ${status}`, finalUrl: current, chain, isHtml: contentType.includes("text/html") };
  }
  return { ok: false, status: null, reason: `More than ${maxRedirects} redirects`, finalUrl: current, chain };
}

/* Collect link hrefs and fragment targets from the hydrated DOM. */
async function inspectPage(page, url) {
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  return page.evaluate(() => {
    const describe = (element) => {
      const nav = element.closest("header, nav, footer, main, aside");
      return nav ? nav.tagName.toLowerCase() : "page";
    };
    const links = [];
    for (const element of document.querySelectorAll("a[href], area[href]")) {
      links.push({ href: element.getAttribute("href"), area: describe(element) });
    }
    for (const element of document.querySelectorAll('link[rel~="canonical"][href], link[rel~="alternate"][hreflang][href]')) {
      const hreflang = element.getAttribute("hreflang");
      links.push({ href: element.getAttribute("href"), area: hreflang ? `hreflang ${hreflang}` : "canonical" });
    }
    const anchors = [...document.querySelectorAll("[id], a[name]")].map((element) => element.id || element.getAttribute("name"));
    return { links, anchors };
  });
}

export async function crawl({ baseUrl, maxPages, request, page, log = () => {} }) {
  const sitemapUrl = new URL("/sitemap.xml", baseUrl).toString();
  const sitemap = await request.get(sitemapUrl, { failOnStatusCode: false });
  if (!sitemap.ok()) throw new Error(`Could not read ${sitemapUrl}: HTTP ${sitemap.status()}.`);
  const locations = parseSitemapLocations(await sitemap.text());
  if (locations.length === 0) throw new Error(`${sitemapUrl} has no <loc> entries.`);
  /* Broken links are only detectable when unknown URLs return a real 404, not a soft 404. */
  const probeUrl = new URL(`/check-links-missing-${Date.now().toString(36)}`, baseUrl).toString();
  const probe = await request.get(probeUrl, { failOnStatusCode: false });
  await probe.dispose();
  if (probe.status() !== 404) {
    throw new Error(
      `Soft 404 detected: ${displayPath(probeUrl)} returned HTTP ${probe.status()} instead of 404, so broken links cannot be detected. Unknown routes must call notFound() before the response starts (see app/[locale]/[...rest]/page.tsx).`,
    );
  }

  /* Sitemap and hreflang URLs use the canonical production origin; treat it as this server. */
  const aliases = [...new Set(locations.map((loc) => new URL(loc).origin))].filter((origin) => origin !== new URL(baseUrl).origin);

  const targets = new Map(); // url -> { result, sources: Map<source, Set<area>>, fragments: Map<fragment, Set<source>> }
  const pageAnchors = new Map(); // url -> Set<id>
  const queue = [];
  const queued = new Set();
  const invalid = [];

  const addTarget = (url, source, area, fragment) => {
    let target = targets.get(url);
    if (!target) {
      target = { result: null, sources: new Map(), fragments: new Map() };
      targets.set(url, target);
    }
    if (source) {
      if (!target.sources.has(source)) target.sources.set(source, new Set());
      target.sources.get(source).add(area);
    }
    if (fragment && !builtInFragments.has(fragment)) {
      if (!target.fragments.has(fragment)) target.fragments.set(fragment, new Set());
      if (source) target.fragments.get(fragment).add(source);
    }
    if (!queued.has(url)) {
      queued.add(url);
      queue.push(url);
    }
  };

  addTarget(new URL("/", baseUrl).toString(), null, null, "");
  for (const loc of locations) {
    const resolved = resolveInternalLink(loc, baseUrl, baseUrl, aliases);
    if (resolved && !resolved.invalid) addTarget(resolved.url, null, null, "");
  }

  let pagesInspected = 0;
  while (queue.length > 0) {
    const url = queue.shift();
    const target = targets.get(url);
    target.result = await checkUrl(request, url);
    if (!target.result.ok || !target.result.isHtml) continue;

    /* Only crawl pages served by this site; redirect chains can leave the origin. */
    const finalUrl = target.result.finalUrl;
    if (new URL(finalUrl).origin !== new URL(baseUrl).origin) continue;
    if (pageAnchors.has(finalUrl)) {
      if (finalUrl !== url) pageAnchors.set(url, pageAnchors.get(finalUrl));
      continue;
    }
    if (pagesInspected >= maxPages) {
      log(`Reached --max-pages ${maxPages}; remaining pages were status-checked but not crawled.`);
      continue;
    }

    const { links, anchors } = await inspectPage(page, finalUrl);
    pagesInspected += 1;
    const anchorSet = new Set(anchors);
    pageAnchors.set(finalUrl, anchorSet);
    pageAnchors.set(url, anchorSet);
    const source = displayPath(finalUrl);

    for (const { href, area } of links) {
      const resolved = resolveInternalLink(href, finalUrl, baseUrl, aliases);
      if (!resolved) continue;
      if (resolved.invalid) {
        invalid.push({ href: resolved.href, source, area });
        continue;
      }
      addTarget(resolved.url, source, area, resolved.fragment);
    }
  }

  return { targets, pageAnchors, invalid, pagesInspected };
}

export function summarize({ targets, pageAnchors, invalid }) {
  const failures = [];
  const passes = [];
  let linksInspected = 0;

  for (const [url, target] of targets) {
    const { result } = target;
    linksInspected += target.sources.size === 0 ? 1 : target.sources.size;
    const sources = [...target.sources.entries()].map(([source, areas]) => `${source} (${[...areas].join(", ")})`);
    if (!result.ok) {
      failures.push({ path: displayPath(url), reason: result.reason, sources: sources.length ? sources : ["sitemap.xml"] });
      continue;
    }
    passes.push({ path: displayPath(url), redirect: result.chain.length ? displayPath(result.finalUrl) : null, sources });

    const anchors = pageAnchors.get(url) ?? pageAnchors.get(result.finalUrl);
    for (const [fragment, fragmentSources] of target.fragments) {
      if (!anchors) continue; // non-HTML or uncrawled target; status already validated
      if (anchors.has(fragment)) continue;
      failures.push({ path: displayPath(url, fragment), reason: `Missing anchor: #${fragment}`, sources: [...fragmentSources] });
    }
  }
  for (const { href, source, area } of invalid) {
    failures.push({ path: href, reason: "Invalid URL", sources: [`${source} (${area})`] });
  }

  passes.sort((a, b) => a.path.localeCompare(b.path));
  failures.sort((a, b) => a.path.localeCompare(b.path));
  return { failures, passes, linksInspected };
}

export function formatReport({ failures, passes, linksInspected, pagesInspected }, { verbose = false } = {}) {
  const lines = ["Internal link validation", "", `Pages inspected: ${pagesInspected}`, `Links inspected: ${linksInspected}`, ""];
  const redirects = passes.filter((pass) => pass.redirect);
  for (const pass of verbose ? passes : []) {
    lines.push(pass.redirect ? `✓ ${pass.path} → ${pass.redirect}` : `✓ ${pass.path}`);
  }
  if (!verbose) {
    lines.push(`✓ ${passes.length} unique internal URLs resolved`);
    if (redirects.length) lines.push("", `Redirected links (valid, but consider linking to the final URL): ${redirects.length}`);
    for (const pass of redirects) {
      lines.push(`  ↪ ${pass.path} → ${pass.redirect}`);
      if (pass.sources.length) lines.push(`    Source: ${pass.sources[0]}${pass.sources.length > 1 ? ` (+${pass.sources.length - 1} more)` : ""}`);
    }
  }
  for (const failure of failures) {
    lines.push("", `✗ ${failure.path}`, `  ${failure.reason}`);
    const shown = failure.sources.slice(0, 5);
    for (const source of shown) lines.push(`  Source: ${source}`);
    if (failure.sources.length > shown.length) lines.push(`  … and ${failure.sources.length - shown.length} more sources`);
  }
  lines.push("");
  lines.push(
    failures.length === 0
      ? "Validation passed: no broken internal links."
      : `Validation failed: ${failures.length} broken link${failures.length === 1 ? "" : "s"}.`,
  );
  return lines.join("\n");
}

function runCommand(command, args) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(command, args, { cwd: projectRoot, stdio: "inherit", shell: process.platform === "win32" });
    child.once("error", rejectPromise);
    child.once("exit", (code, signal) =>
      code === 0 ? resolvePromise() : rejectPromise(new Error(`${command} exited with ${signal ?? `code ${code}`}.`)),
    );
  });
}

async function isResponding(url) {
  try {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(1_500) });
    await response.body?.cancel();
    return true;
  } catch {
    return false;
  }
}

async function startLocalServer(options) {
  if (options.build || !existsSync(buildIdPath)) {
    console.log("Building the production site...");
    await runCommand(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "build"]);
  }
  if (!existsSync(buildIdPath)) throw new Error("The production build did not produce .next/BUILD_ID.");

  const baseUrl = `http://localhost:${options.port}`;
  if (await isResponding(baseUrl)) {
    throw new Error(`Port ${options.port} is already in use. Pass --port <free-port>, or --base-url to check that server.`);
  }

  /* Start next directly (not through npm) so stopping the child stops the server. */
  const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "start", "--hostname", "localhost", "--port", String(options.port)], {
    cwd: projectRoot,
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  const startedAt = Date.now();
  while (Date.now() - startedAt < 30_000) {
    if (child.exitCode !== null) throw new Error("The production server exited before becoming ready.");
    if (await isResponding(baseUrl)) return { baseUrl, stop: () => child.kill("SIGTERM") };
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 300));
  }
  child.kill("SIGTERM");
  throw new Error(`Timed out waiting for the production server at ${baseUrl}.`);
}

export async function main(args = process.argv.slice(2)) {
  const options = parseArguments(args);
  if (options.help) {
    console.log(usage());
    return 0;
  }

  const server = options.baseUrl ? { baseUrl: options.baseUrl, stop: () => {} } : await startLocalServer(options);
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ baseURL: server.baseUrl });
    /* Links are in the DOM; skip heavy assets to keep the crawl fast. */
    await context.route("**/*", (route) =>
      ["image", "media", "font"].includes(route.request().resourceType()) ? route.abort() : route.continue(),
    );
    const page = await context.newPage();
    console.log(`Checking internal links on ${server.baseUrl}...\n`);
    const crawled = await crawl({ baseUrl: server.baseUrl, maxPages: options.maxPages, request: context.request, page, log: console.warn });
    const summary = summarize(crawled);
    console.log(formatReport({ ...summary, pagesInspected: crawled.pagesInspected }, { verbose: options.verbose }));
    return summary.failures.length === 0 ? 0 : 1;
  } finally {
    await browser.close();
    server.stop();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().then(
    (status) => {
      process.exitCode = status;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    },
  );
}
