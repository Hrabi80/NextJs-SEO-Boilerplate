import type { ArticleBlock, ArticleTranslation, RichText } from "@/types/article";

const WORDS_PER_MINUTE = 200;

function richTextWords(text: RichText): string {
  return typeof text === "string" ? text : text.map((node) => (typeof node === "string" ? node : node.text)).join(" ");
}

function blockWords(block: ArticleBlock): string {
  switch (block.type) {
    case "intro":
    case "paragraph":
    case "quote":
      return richTextWords(block.text);
    case "heading":
      return block.text;
    case "list":
      return block.items.map(richTextWords).join(" ");
    case "image":
    case "code":
      return block.caption ?? "";
    case "table":
      return [block.caption, ...block.head, ...block.rows.flat()].map(richTextWords).join(" ");
  }
}

/** Estimate minutes for the title, body and FAQ at 200 words per minute, rounded up. */
export function getReadingTimeMinutes(translation: ArticleTranslation): number {
  const text = [
    translation.title,
    ...translation.content.map(blockWords),
    ...translation.faq.flatMap(({ question, answer }) => [question, answer]),
  ].join(" ");
  const words = text.split(/\s+/u).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
