import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const intlRequire = createRequire(require.resolve("next-intl"));
const coreRequire = createRequire(intlRequire.resolve("use-intl/core"));
const { parse } = coreRequire("@formatjs/icu-messageformat-parser");

function routingLocales(configPath) {
  const text = require("node:fs").readFileSync(configPath, "utf8");
  const file = ts.createSourceFile(configPath, text, ts.ScriptTarget.Latest, true);
  const call = file.statements.flatMap((statement) => {
    const found = [];
    function visit(node) {
      if (ts.isCallExpression(node) && node.expression.getText(file) === "defineRouting") found.push(node);
      ts.forEachChild(node, visit);
    }
    visit(statement);
    return found;
  })[0];
  const config = call?.arguments[0];
  if (!config || !ts.isObjectLiteralExpression(config)) throw new Error("Could not read locales from i18n/routing.ts");
  const properties = new Map(config.properties.filter(ts.isPropertyAssignment).map((p) => [p.name.getText(file).replaceAll(/["']/g, ""), p.initializer]));
  const localeArray = properties.get("locales");
  const defaultNode = properties.get("defaultLocale");
  if (!localeArray || !ts.isArrayLiteralExpression(localeArray) || !defaultNode || !ts.isStringLiteral(defaultNode))
    throw new Error("i18n/routing.ts must declare static locales and defaultLocale values");
  return { locales: localeArray.elements.map((item) => item.text), defaultLocale: defaultNode.text };
}

function argumentNames(message) {
  const found = new Set();
  function walk(nodes) {
    for (const node of nodes) {
      if (node.type === 1 || node.type === 2 || node.type === 3 || node.type === 4 || node.type === 5 || node.type === 6 || node.type === 8) found.add(node.value);
      if (node.options) for (const option of Object.values(node.options)) walk(option.value);
      if (node.children) walk(node.children);
    }
  }
  walk(parse(message));
  return found;
}

function flatten(value, prefix = "", result = new Map()) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (prefix) result.set(prefix, "[object]");
    for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, result);
  } else result.set(prefix, value);
  return result;
}

export async function validateTranslations({ root, locales, defaultLocale }) {
  const issues = [];
  const counts = new Map();
  const namespaces = (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  const catalogs = new Map();
  for (const namespace of namespaces) {
    for (const locale of locales) {
      const file = path.join(root, namespace, `${locale}.json`);
      let catalog;
      try { catalog = JSON.parse(await readFile(file, "utf8")); }
      catch (error) {
        issues.push({ locale, kind: error.code === "ENOENT" ? "Missing translation files" : "Invalid JSON", key: namespace, detail: error.code === "ENOENT" ? `${namespace}/${locale}.json` : error.message });
        continue;
      }
      catalogs.set(`${namespace}/${locale}`, flatten(catalog));
    }
  }
  for (const locale of locales) counts.set(locale, 0);
  for (const namespace of namespaces) {
    const reference = catalogs.get(`${namespace}/${defaultLocale}`);
    if (!reference) continue;
    counts.set(defaultLocale, counts.get(defaultLocale) + [...reference.values()].filter((value) => value !== "[object]").length);
    for (const [key, value] of reference) {
      if (typeof value === "string" && value !== "[object]") {
        if (!value.trim()) issues.push({ locale: defaultLocale, kind: "Empty translations", key: `${namespace}.${key}` });
        try { argumentNames(value); } catch (error) { issues.push({ locale: defaultLocale, kind: "Invalid ICU messages", key: `${namespace}.${key}`, detail: error.message }); }
      }
    }
    for (const locale of locales.filter((item) => item !== defaultLocale)) {
      const translated = catalogs.get(`${namespace}/${locale}`);
      if (!translated) continue;
      counts.set(locale, counts.get(locale) + [...translated.values()].filter((value) => value !== "[object]").length);
      for (const [key, value] of reference) {
        const fullKey = `${namespace}.${key}`;
        if (!translated.has(key)) { issues.push({ locale, kind: "Missing keys", key: fullKey }); continue; }
        const other = translated.get(key);
        if (value === "[object]" && other === "[object]") continue;
        if (typeof value !== typeof other || Array.isArray(value) !== Array.isArray(other)) {
          issues.push({ locale, kind: "Inconsistent types", key: fullKey }); continue;
        }
        if (typeof value === "string" && typeof other === "string") {
          if (!other.trim()) issues.push({ locale, kind: "Empty translations", key: fullKey });
          try {
            const expected = argumentNames(value), actual = argumentNames(other);
            for (const name of expected) if (!actual.has(name)) issues.push({ locale, kind: "Missing message arguments", key: fullKey, detail: `{${name}}` });
            for (const name of actual) if (!expected.has(name)) issues.push({ locale, kind: "Unexpected message arguments", key: fullKey, detail: `{${name}}` });
          } catch (error) { issues.push({ locale, kind: "Invalid ICU messages", key: fullKey, detail: error.message }); }
        }
      }
      for (const key of translated.keys()) if (!reference.has(key)) issues.push({ locale, kind: "Extra keys", key: `${namespace}.${key}` });
    }
  }
  return { issues: issues.sort((a,b) => a.locale.localeCompare(b.locale) || a.kind.localeCompare(b.kind) || a.key.localeCompare(b.key)), counts };
}

const { locales, defaultLocale } = routingLocales("i18n/routing.ts");
const { issues, counts } = await validateTranslations({ root: "i18n/translations", locales, defaultLocale });
console.log("Translation validation\n");
console.log(`Reference locale: ${defaultLocale}`);
console.log(`Supported locales: ${locales.join(", ")}\n`);
for (const locale of locales) console.log(`${issues.some((issue) => issue.locale === locale) ? "✗" : "✓"} ${locale} — ${counts.get(locale) ?? 0} translation keys`);
if (!issues.length) console.log("\nTranslation validation passed.\nNo issues detected.");
else {
  const groups = new Map();
  for (const issue of issues) {
    const group = `${issue.locale}\0${issue.kind}`;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(issue);
  }
  for (const [group, entries] of groups) {
    const [locale, kind] = group.split("\0");
    console.log(`\n[${locale}] ${kind}:`);
    for (const issue of entries) console.log(`  - ${issue.key}${issue.detail ? `: ${issue.detail}` : ""}`);
  }
  console.log(`\nTranslation validation failed.\n\n${issues.length} issues detected.`);
  process.exitCode = 1;
}
