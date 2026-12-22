import assert from "node:assert/strict";
import test from "node:test";
import { aggregateSamples, parseArguments, summarizeLighthouseReport, summarizeRuns } from "./run.mjs";

test("defaults to the representative mobile routes and three sequential runs", () => {
  const options = parseArguments([], {});
  assert.deepEqual(options.routes, ["/", "/portfolio", "/articles", "/fr", "/ar"]);
  assert.equal(options.profile, "mobile");
  assert.equal(options.runs, 3);
});

test("accepts targeted routes, desktop profile, and single-run diagnosis", () => {
  const options = parseArguments(["--routes", "/,/fr", "--route", "/ar", "--profile=desktop", "--runs", "1"], {});
  assert.deepEqual(options.routes, ["/", "/fr", "/ar"]);
  assert.equal(options.profile, "desktop");
  assert.equal(options.runs, 1);
});

test("reuses a configured production origin and validates route inputs", () => {
  const options = parseArguments(["--base-url", "https://staging.example", "--route", "/articles"], {});
  assert.equal(options.baseUrl, "https://staging.example");
  assert.throws(() => parseArguments(["--route", "portfolio"], {}), /beginning with one slash/);
  assert.throws(() => parseArguments(["--runs", "0"], {}), /positive integer/);
});

test("summarizes Lighthouse metrics and resource transfers without treating TBT as INP", () => {
  const summary = summarizeLighthouseReport({
    categories: { performance: { score: 0.91 } },
    audits: {
      "largest-contentful-paint": { numericValue: 2_100 },
      "cumulative-layout-shift": { numericValue: 0.04 },
      "total-blocking-time": { numericValue: 180 },
      "first-contentful-paint": { numericValue: 1_000 },
      "speed-index": { numericValue: 1_400 },
      "server-response-time": { numericValue: 250 },
      "resource-summary": {
        details: {
          items: [
            { resourceType: "script", transferSize: 120_000 },
            { resourceType: "image", transferSize: 40_000 },
            { resourceType: "font", transferSize: 15_000 },
            { resourceType: "total", transferSize: 200_000, requestCount: 28 },
          ],
        },
      },
    },
  });

  assert.deepEqual(summary, {
    lcpMs: 2_100,
    cls: 0.04,
    tbtMs: 180,
    fcpMs: 1_000,
    speedIndexMs: 1_400,
    serverResponseMs: 250,
    score: 91,
    scriptsBytes: 120_000,
    imagesBytes: 40_000,
    fontsBytes: 15_000,
    totalBytes: 200_000,
    requests: 28,
  });
  assert.equal("inpMs" in summary, false);
});

test("reports median and range, while preserving unavailable metrics", () => {
  assert.deepEqual(aggregateSamples([4, 1, 9]), { median: 4, min: 1, max: 9, count: 3 });
  assert.deepEqual(aggregateSamples([2, 8]), { median: 5, min: 2, max: 8, count: 2 });
  assert.deepEqual(aggregateSamples([null, Number.NaN]), { median: null, min: null, max: null, count: 0 });
});

test("retains Lighthouse and browser settings with each route summary", () => {
  const result = summarizeRuns("/", [{
    lighthouseVersion: "13.6.0",
    userAgent: "Chrome/140",
    configSettings: { formFactor: "mobile", throttlingMethod: "simulate" },
    categories: { performance: { score: 0.9 } },
  }], [{ json: "home.report.json", html: "home.report.html" }]);

  assert.equal(result.route, "/");
  assert.deepEqual(result.reports, [{ json: "home.report.json", html: "home.report.html" }]);
  assert.deepEqual(result.environments, [{
    lighthouseVersion: "13.6.0",
    browser: "Chrome/140",
    networkUserAgent: null,
    formFactor: "mobile",
    throttlingMethod: "simulate",
    throttling: null,
    screenEmulation: null,
  }]);
  assert.equal(result.aggregate.score.median, 90);
});
