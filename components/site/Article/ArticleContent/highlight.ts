import type { ArticleCodeLanguage } from "@/types/article";

/*
 * Minimal syntax highlighting for short article snippets, run on the server. It is a
 * tokenizer, not a parser: it marks comments, strings, keywords, numbers and property
 * names so a 5–20 line example is easier to scan. Unknown languages render as plain text.
 * Output is plain text segments; React escapes them, so no HTML is ever injected.
 */

export type CodeTokenKind = "comment" | "string" | "keyword" | "number" | "property";
export type CodeToken = { text: string; kind?: CodeTokenKind };

type Rule = readonly [CodeTokenKind, RegExp];

const doubleQuoted = /"(?:\\.|[^"\\\n])*"/y;
const singleQuoted = /'(?:\\.|[^'\\\n])*'/y;

const script: readonly Rule[] = [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  ["string", doubleQuoted],
  ["string", singleQuoted],
  ["string", /`(?:\\.|[^`\\])*`/y],
  [
    "keyword",
    /\b(?:import|export|from|const|let|var|function|return|type|interface|async|await|if|else|new|default|as|satisfies|true|false|null|undefined)\b/y,
  ],
  ["number", /\b\d+(?:\.\d+)?\b/y],
];

const rules: Partial<Record<ArticleCodeLanguage, readonly Rule[]>> = {
  ts: script,
  tsx: script,
  js: script,
  json: [
    ["property", /"(?:\\.|[^"\\\n])*"(?=\s*:)/y],
    ["string", doubleQuoted],
    ["keyword", /\b(?:true|false|null)\b/y],
    ["number", /-?\b\d+(?:\.\d+)?\b/y],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?\*\//y],
    ["property", /[\w-]+(?=\s*:)/y],
    ["string", doubleQuoted],
    ["number", /\b\d+(?:\.\d+)?(?:px|rem|em|%|s|ms)?\b/y],
  ],
  bash: [
    ["comment", /(?<=^|\s)#[^\n]*/my],
    ["string", doubleQuoted],
    ["string", singleQuoted],
    ["keyword", /(?<=^|\s)--?[\w-]+/my],
  ],
  http: [
    ["keyword", /^HTTP\/[\d.]+ \d{3}[^\n]*/my],
    ["property", /^[\w-]+(?=:)/my],
  ],
};

export function highlightCode(code: string, language?: ArticleCodeLanguage): CodeToken[] {
  const languageRules = language ? rules[language] : undefined;
  if (!languageRules) return [{ text: code }];

  const tokens: CodeToken[] = [];
  let plain = "";
  let index = 0;
  while (index < code.length) {
    let matched = false;
    for (const [kind, pattern] of languageRules) {
      pattern.lastIndex = index;
      const match = pattern.exec(code);
      if (match && match[0].length > 0) {
        if (plain) tokens.push({ text: plain });
        plain = "";
        tokens.push({ text: match[0], kind });
        index += match[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      plain += code[index];
      index += 1;
    }
  }
  if (plain) tokens.push({ text: plain });
  return tokens;
}
