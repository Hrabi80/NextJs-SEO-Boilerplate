import fs from "node:fs";
import path from "node:path";

const roots = ["app", "components", "lib", "styles"];
const allowedExtensions = new Set([".js", ".jsx", ".ts", ".tsx", ".css", ".mjs"]);
const rules = [
  [/#(?:[\da-f]{3,8})\b|\b(?:rgb|rgba|hsl|hsla)\s*\(/i, "raw color value"],
  [/bg-\[|text-\[(?:#|rgb|rgba|hsl|hsla)/i, "arbitrary color utility"],
  [/rounded-\[/i, "arbitrary radius utility"],
  [/shadow-\[/i, "arbitrary shadow utility"],
  [
    /(?:^|\s)(?:-?m[lr]-|-?p[lr]-|left-|right-|text-left\b|text-right\b)/i,
    "physical direction utility",
  ],
];
const files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (
      allowedExtensions.has(path.extname(file)) &&
      file !== path.join("styles", "tokens.css")
    )
      files.push(file);
  }
}
for (const root of roots) walk(root);
let failed = false;
for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const [pattern, message] of rules) {
      if (pattern.test(line)) {
        console.error(`${file}:${index + 1}: ${message}`);
        failed = true;
      }
    }
  });
}
if (failed) process.exitCode = 1;
else console.log("Design token check passed.");
