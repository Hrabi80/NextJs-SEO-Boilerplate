#!/usr/bin/env node

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const buildIdPath = join(projectRoot, ".next", "BUILD_ID");
const defaultRoutes = ["/", "/portfolio", "/articles", "/fr", "/ar"];
const metrics = [
  ["lcpMs", "LCP", "Largest Contentful Paint", "seconds"],
  ["cls", "CLS", "Cumulative Layout Shift", "unitless"],
  ["tbtMs", "TBT", "Total Blocking Time", "milliseconds"],
  ["fcpMs", "FCP", "First Contentful Paint", "seconds"],
  ["speedIndexMs", "SI", "Speed Index", "seconds"],
  ["serverResponseMs", "Response", "Server response timing", "milliseconds"],
  ["score", "Score", "Lighthouse performance score", "percent"],
  ["scriptsBytes", "JS", "JavaScript transfer", "bytes"],
  ["imagesBytes", "Images", "Image transfer", "bytes"],
  ["fontsBytes", "Fonts", "Font transfer", "bytes"],
  ["totalBytes", "Total", "Total transfer", "bytes"],
  ["requests", "Req", "Network request count", "count"],
];

function usage() {
  return `Usage: npm run test:performance [-- options]

Runs sequential Lighthouse performance measurements against a production site.
With no --base-url, the runner starts the local production build on localhost.

Options:
  --route <path>       Add a route (repeatable); replaces defaults when first used
  --routes <paths>     Comma-separated route paths; replaces defaults
  --base-url <url>     Reuse an existing production server; do not manage it
  --profile <profile>  mobile (default) or desktop
  --runs <count>       Sequential measurements per route (default: 3)
  --port <port>        Port for a managed local server (default: 3000)
  --build              Run npm run build once before a managed local session
  --plan               Print the selected run plan without starting anything
  --help               Show this help

Examples:
  npm run test:performance
  npm run test:performance -- --route /ar --runs 1
  npm run test:performance -- --routes /,/portfolio,/articles,/fr,/ar
  npm run test:performance -- --profile desktop --runs 3
  npm run test:performance -- --base-url https://staging.example --route /fr
`;
}

function takeValue(args, index, option) {
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${option} requires a value.`);
  return value;
}

function splitRoutes(value) {
  return value
    .split(",")
    .map((route) => route.trim())
    .filter(Boolean);
}

export function parseArguments(args, env = process.env) {
  const options = {
    baseUrl: env.PERFORMANCE_BASE_URL,
    profile: "mobile",
    runs: 3,
    port: 3000,
    routes: [],
    routesSpecified: false,
    build: false,
    plan: false,
    help: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const [name, inlineValue] = args[index].split(/=(.*)/s, 2);
    const readValue = () => inlineValue ?? takeValue(args, index++, name);

    if (name === "--help" || name === "-h") options.help = true;
    else if (name === "--base-url") options.baseUrl = readValue();
    else if (name === "--profile") options.profile = readValue();
    else if (name === "--runs") options.runs = Number(readValue());
    else if (name === "--port") options.port = Number(readValue());
    else if (name === "--route") {
      if (!options.routesSpecified) options.routes = [];
      options.routesSpecified = true;
      options.routes.push(readValue());
    } else if (name === "--routes") {
      options.routesSpecified = true;
      options.routes = splitRoutes(readValue());
    } else if (name === "--build") options.build = true;
    else if (name === "--plan") options.plan = true;
    else throw new Error(`Unknown option: ${name}\n\n${usage()}`);
  }

  if (!options.routesSpecified) options.routes = [...defaultRoutes];
  options.routes = [...new Set(options.routes)];

  if (!options.routes.length) throw new Error("Select at least one route.");
  for (const route of options.routes) {
    if (!route.startsWith("/") || route.startsWith("//")) {
      throw new Error(`Route must be a local path beginning with one slash: ${route}`);
    }
  }
  if (!Number.isInteger(options.runs) || options.runs < 1) {
    throw new Error("--runs must be a positive integer.");
  }
  if (!Number.isInteger(options.port) || options.port < 1 || options.port > 65535) {
    throw new Error("--port must be an integer from 1 through 65535.");
  }
  if (!new Set(["mobile", "desktop"]).has(options.profile)) {
    throw new Error("--profile must be mobile or desktop.");
  }
  if (options.baseUrl) {
    const parsed = new URL(options.baseUrl);
    if (!new Set(["http:", "https:"]).has(parsed.protocol)) {
      throw new Error("--base-url must use HTTP or HTTPS.");
    }
    if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
      throw new Error("--base-url must be an origin, without a path, query, or fragment.");
    }
    options.baseUrl = parsed.origin;
    if (options.build) throw new Error("--build cannot be used with --base-url.");
  }

  return options;
}

function auditValue(report, auditId) {
  const value = report.audits?.[auditId]?.numericValue;
  return Number.isFinite(value) ? value : null;
}

function resourceValue(report, resourceType, property) {
  const rows = report.audits?.["resource-summary"]?.details?.items;
  if (!Array.isArray(rows)) return null;
  const row = rows.find((item) => item.resourceType === resourceType);
  const value = row?.[property];
  return Number.isFinite(value) ? value : null;
}

export function summarizeLighthouseReport(report) {
  const resourceSummary = report.audits?.["resource-summary"]?.details?.items;
  const totalRequests = Array.isArray(resourceSummary)
    ? resourceSummary.find((item) => item.resourceType === "total")?.requestCount
    : undefined;

  return {
    lcpMs: auditValue(report, "largest-contentful-paint"),
    cls: auditValue(report, "cumulative-layout-shift"),
    tbtMs: auditValue(report, "total-blocking-time"),
    fcpMs: auditValue(report, "first-contentful-paint"),
    speedIndexMs: auditValue(report, "speed-index"),
    serverResponseMs: auditValue(report, "server-response-time"),
    score: Number.isFinite(report.categories?.performance?.score)
      ? report.categories.performance.score * 100
      : null,
    scriptsBytes: resourceValue(report, "script", "transferSize"),
    imagesBytes: resourceValue(report, "image", "transferSize"),
    fontsBytes: resourceValue(report, "font", "transferSize"),
    totalBytes: resourceValue(report, "total", "transferSize"),
    requests: Number.isFinite(totalRequests) ? totalRequests : null,
  };
}

export function aggregateSamples(samples) {
  const present = samples.filter(Number.isFinite).sort((a, b) => a - b);
  if (!present.length) return { median: null, min: null, max: null, count: 0 };
  const middle = Math.floor(present.length / 2);
  const median =
    present.length % 2 === 0
      ? (present[middle - 1] + present[middle]) / 2
      : present[middle];
  return { median, min: present[0], max: present.at(-1), count: present.length };
}

function formatMetric(metric, summary, requestedRuns) {
  if (summary.count === 0) return "—";
  const format = (value) => {
    if (metric.unit === "seconds") return `${(value / 1000).toFixed(2)}s`;
    if (metric.unit === "milliseconds") return `${Math.round(value)}ms`;
    if (metric.unit === "unitless") return value.toFixed(3);
    if (metric.unit === "percent") return `${Math.round(value)}%`;
    if (metric.unit === "bytes") return `${(value / 1000).toFixed(1)}KB`;
    return String(Math.round(value));
  };
  if (requestedRuns === 1) return `${format(summary.median)} (1 run)`;
  return `${format(summary.median)} [${format(summary.min)}–${format(summary.max)}]`;
}

function reportSlug(route, index) {
  const readable = route
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z\d]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  const digest = createHash("sha1").update(route).digest("hex").slice(0, 6);
  return `${String(index + 1).padStart(2, "0")}-${readable || "home"}-${digest}`;
}

function makeRunId() {
  return new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
}

function runCommand(command, args, options = {}) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      stdio: "inherit",
      ...options,
    });
    child.once("error", rejectPromise);
    child.once("exit", (code, signal) => {
      if (code === 0) resolvePromise();
      else rejectPromise(new Error(`${command} exited with ${signal ?? `code ${code}`}.`));
    });
  });
}

async function getStatus(url, timeoutMs = 1_500) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    await response.body?.cancel();
    return response.status;
  } catch {
    return null;
  }
}

async function assertProductionBuild(baseUrl, buildId) {
  const manifestUrl = new URL(`/_next/static/${buildId}/_buildManifest.js`, baseUrl);
  const status = await getStatus(manifestUrl.toString());
  return status !== null && status >= 200 && status < 300;
}

async function getRouteResponse(url) {
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(1_500),
    });
    await response.body?.cancel();
    return { status: response.status, location: response.headers.get("location") };
  } catch {
    return null;
  }
}

async function waitForManagedServer(child, baseUrl, buildId) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 30_000) {
    if (child.exitCode !== null) throw new Error("The managed production server exited before becoming ready.");
    if (await assertProductionBuild(baseUrl, buildId)) return;
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 400));
  }
  throw new Error(`Timed out waiting for the production build at ${baseUrl}.`);
}

async function makeLocalServer(options) {
  if (!existsSync(buildIdPath) || options.build) {
    console.log("Building once for the selected production measurement session...");
    await runCommand("npm", ["run", "build"]);
  }
  if (!existsSync(buildIdPath)) throw new Error("The production build did not produce .next/BUILD_ID.");

  const buildId = readFileSync(buildIdPath, "utf8").trim();
  const baseUrl = `http://localhost:${options.port}`;
  if (await assertProductionBuild(baseUrl, buildId)) {
    for (const route of options.routes) {
      const response = await getRouteResponse(new URL(route, baseUrl).toString());
      if (!response || response.status < 200 || response.status >= 300) {
        const result = response
          ? `HTTP ${response.status}${response.location ? ` (Location: ${response.location})` : ""}`
          : "no response";
        throw new Error(
          `A production server for this build is running at ${baseUrl}, but selected route ${route} returned ${result}. Use --port <free-port> to start a runner-managed localhost server, or pass --base-url for a known-good production origin.`,
        );
      }
    }
    console.log(`Reusing production server for build ${buildId} at ${baseUrl}.`);
    return { baseUrl, child: null };
  }

  const rootStatus = await getStatus(`${baseUrl}/`);
  if (rootStatus !== null) {
    throw new Error(
      `Port ${options.port} is already serving a different app or build. Use --port <port>, or --base-url <production-origin> to reuse an existing production server.`,
    );
  }

  const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
  const child = spawn(npmCommand, ["run", "start", "--", "--hostname", "localhost", "--port", String(options.port)], {
    cwd: projectRoot,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  let spawnError;
  child.once("error", (error) => {
    spawnError = error;
  });
  try {
    await waitForManagedServer(child, baseUrl, buildId);
  } catch (error) {
    await stopManagedServer(child);
    if (spawnError) throw new Error(`Could not start the production server: ${spawnError.message}`);
    throw error;
  }
  console.log(`Started production server for build ${buildId} at ${baseUrl}.`);
  return { baseUrl, child };
}

async function stopManagedServer(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await Promise.race([
    new Promise((resolvePromise) => child.once("exit", resolvePromise)),
    new Promise((resolvePromise) => setTimeout(resolvePromise, 4_000)),
  ]);
  if (child.exitCode === null) child.kill("SIGKILL");
}

function resolveLighthouseCommand() {
  const lighthousePath = join(projectRoot, "node_modules", ".bin", "lighthouse");
  if (existsSync(lighthousePath)) return lighthousePath;
  throw new Error(
    "Lighthouse CLI is not installed. Required development dependency: lighthouse. This runner does not install packages.",
  );
}

function resolveLighthouseEnvironment() {
  const environment = { ...process.env };
  if (environment.CHROME_PATH) return environment;

  const playwrightChromiumPath = chromium.executablePath();
  if (existsSync(playwrightChromiumPath)) {
    environment.CHROME_PATH = playwrightChromiumPath;
    console.log("Using the existing Playwright Chromium installation for Lighthouse.");
  }
  return environment;
}

async function measure(lighthouseCommand, url, outputBase, profile, environment) {
  const args = [
    url,
    "--only-categories=performance",
    "--throttling-method=simulate",
    "--output=json",
    "--output=html",
    `--output-path=${outputBase}`,
    "--quiet",
    profile === "mobile" ? "--form-factor=mobile" : "--preset=desktop",
  ];
  await runCommand(lighthouseCommand, args, { env: environment });
  const jsonPath = `${outputBase}.report.json`;
  return JSON.parse(readFileSync(jsonPath, "utf8"));
}

function printSummary(results, options, reportDirectory) {
  const labels = metrics.map(([, label]) => label);
  console.log(`\nLighthouse ${options.profile} results (${options.runs} run${options.runs === 1 ? "" : "s"} per route)`);
  console.log(`Reports: ${reportDirectory}`);
  console.log(`INP: not measured; Lighthouse TBT is a lab diagnostic, not INP. Scores and CWV references are advisory.`);
  console.log(["Route", ...labels].join("\t"));

  for (const result of results) {
    const row = [result.route];
    for (const [key, label, description, unit] of metrics) {
      row.push(formatMetric({ key, label, description, unit }, result.aggregate[key], options.runs));
    }
    console.log(row.join("\t"));
  }

  const advisories = [];
  for (const result of results) {
    const lcp = result.aggregate.lcpMs.median;
    const cls = result.aggregate.cls.median;
    if (lcp !== null && lcp > 2_500) advisories.push(`${result.route}: median lab LCP is above the 2.5s field reference.`);
    if (cls !== null && cls > 0.1) advisories.push(`${result.route}: median lab CLS is above the 0.1 field reference.`);
  }
  if (advisories.length) {
    console.log("\nAdvisories (non-failing):");
    for (const advisory of advisories) console.log(`- ${advisory}`);
  }
}

export function summarizeRuns(route, reports, reportPaths) {
  const samples = reports.map(summarizeLighthouseReport);
  const aggregate = Object.fromEntries(
    metrics.map(([key]) => [key, aggregateSamples(samples.map((sample) => sample[key]))]),
  );
  const environments = reports.map((report) => ({
    lighthouseVersion: report.lighthouseVersion ?? null,
    browser: report.environment?.hostUserAgent ?? report.userAgent ?? null,
    networkUserAgent: report.environment?.networkUserAgent ?? null,
    formFactor: report.configSettings?.formFactor ?? null,
    throttlingMethod: report.configSettings?.throttlingMethod ?? null,
    throttling: report.configSettings?.throttling ?? null,
    screenEmulation: report.configSettings?.screenEmulation ?? null,
  }));
  return { route, reports: reportPaths, samples, aggregate, environments };
}

export async function main(args = process.argv.slice(2)) {
  const options = parseArguments(args);
  if (options.help) {
    console.log(usage());
    return 0;
  }

  const baseUrl = options.baseUrl;
  if (options.plan) {
    console.log(`Profile: ${options.profile}; runs per route: ${options.runs}; server: ${baseUrl ?? `managed local production server on port ${options.port}`}`);
    for (const route of options.routes) console.log(`${route} → ${new URL(route, baseUrl ?? `http://localhost:${options.port}`).toString()}`);
    console.log("No build, server, browser, or Lighthouse run started.");
    return 0;
  }

  const lighthouseCommand = resolveLighthouseCommand();
  const lighthouseEnvironment = resolveLighthouseEnvironment();
  let server = { baseUrl, child: null };
  if (!baseUrl) server = await makeLocalServer(options);

  const reportDirectory = join(projectRoot, ".next", "performance-reports", makeRunId());
  mkdirSync(reportDirectory, { recursive: true });
  const results = [];

  try {
    for (const [routeIndex, route] of options.routes.entries()) {
      const routeReports = [];
      const reportPaths = [];
      const url = new URL(route, server.baseUrl).toString();
      console.log(`\nMeasuring ${url}`);
      for (let runIndex = 0; runIndex < options.runs; runIndex += 1) {
        const filename = `${reportSlug(route, routeIndex)}-run-${runIndex + 1}`;
        const outputBase = join(reportDirectory, filename);
        const report = await measure(lighthouseCommand, url, outputBase, options.profile, lighthouseEnvironment);
        routeReports.push(report);
        reportPaths.push({ json: `${filename}.report.json`, html: `${filename}.report.html` });
        console.log(`Saved run ${runIndex + 1}/${options.runs}: ${filename}.report.{json,html}`);
      }
      results.push(summarizeRuns(route, routeReports, reportPaths));
    }

    const summary = {
      generatedAt: new Date().toISOString(),
      evidence: "lighthouse-lab",
      profile: options.profile,
      throttlingMethod: "simulate",
      runsPerRoute: options.runs,
      baseUrl: server.baseUrl,
      inpMeasured: false,
      results,
    };
    writeFileSync(join(reportDirectory, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
    printSummary(results, options, reportDirectory);
    return 0;
  } finally {
    await stopManagedServer(server.child);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().then((status) => {
    process.exitCode = status;
  }).catch((error) => {
    console.error(`Performance run failed: ${error.message}`);
    process.exitCode = 1;
  });
}
