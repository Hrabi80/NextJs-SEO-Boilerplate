import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/layout";
import { CSHeading, CSLink, CSSection } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ArticleBlock, RichText } from "@/types/article";
import { highlightCode, type CodeTokenKind } from "./highlight";

/** Content blocks whose links are already resolved to locale-specific URLs. */
export type CSArticleContentBlock = ArticleBlock<string>;

type CSArticleContentProps = {
  blocks: readonly CSArticleContentBlock[];
  /** Localized accessible name for scrollable code samples. */
  codeLabel: string;
  /**
   * Optional complementary column, such as `CSArticleAside`. It sits beside the text on
   * large screens (sticky) and before the text on small screens.
   */
  aside?: ReactNode;
  className?: string;
};

const isExternal = (href: string) => /^https?:\/\//.test(href);

/* Semantic tokens only, readable on `bg-surface` in light and dark themes. */
const codeTokenClass: Record<CodeTokenKind, string> = {
  comment: "text-fg-muted italic",
  string: "text-accent-fg",
  number: "text-accent-fg",
  keyword: "text-link",
  property: "text-link",
};
const inlineLinkClass = "underline decoration-1 underline-offset-4";

function renderRichText(text: RichText<string>): ReactNode {
  if (typeof text === "string") return text;
  return text.map((node, index) => {
    if (typeof node === "string") return node;
    switch (node.type) {
      case "strong":
        return (
          <strong key={index} className="font-semibold text-fg">
            {node.text}
          </strong>
        );
      case "em":
        return <em key={index}>{node.text}</em>;
      case "code":
        /* `dir="ltr"` isolates Latin identifiers inside Arabic sentences. */
        return (
          <code key={index} dir="ltr" className="rounded-xs bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-fg">
            {node.text}
          </code>
        );
      case "link":
        return isExternal(node.href) ? (
          <CSLink key={index} href={node.href} target="_blank" rel="noopener noreferrer" className={inlineLinkClass}>
            {node.text}
          </CSLink>
        ) : (
          <CSLink key={index} href={node.href} className={inlineLinkClass}>
            {node.text}
          </CSLink>
        );
    }
  });
}

function renderBlock(block: CSArticleContentBlock, index: number, codeLabel: string): ReactNode {
  switch (block.type) {
    case "intro":
      return (
        <p key={index} className="text-h4 font-normal! text-fg">
          {renderRichText(block.text)}
        </p>
      );
    case "paragraph":
      return <p key={index}>{renderRichText(block.text)}</p>;
    case "heading":
      return block.level === 2 ? (
        /* `scroll-mt` keeps anchored headings clear of the sticky navbar. */
        <CSHeading key={index} id={block.id} as="h2" size="h3" className="scroll-mt-24 pt-6">
          {block.text}
        </CSHeading>
      ) : (
        <CSHeading key={index} id={block.id} as="h3" size="h4" className="scroll-mt-24 pt-2">
          {block.text}
        </CSHeading>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          key={index}
          className={`${block.ordered ? "list-decimal" : "list-disc"} space-y-2 ps-6 marker:text-fg-muted`}
        >
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex} className="ps-1">
              {renderRichText(item)}
            </li>
          ))}
        </List>
      );
    }
    case "quote":
      return (
        <figure key={index} className="border-s-2 border-accent ps-6">
          <blockquote className="text-h4 font-normal! text-fg">{renderRichText(block.text)}</blockquote>
          {block.cite && <figcaption className="mt-3 text-body-sm text-fg-muted">{block.cite}</figcaption>}
        </figure>
      );
    case "image":
      return (
        <figure key={index}>
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(min-width: 768px) 720px, 100vw"
            unoptimized={block.src.endsWith(".svg")}
            className="h-auto w-full rounded-card border border-line bg-surface"
          />
          {block.caption && (
            <figcaption className="mt-3 text-body-sm text-fg-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    case "code":
      return (
        <figure key={index}>
          {/* Focusable so keyboard users can scroll long lines. Code always reads left to right. */}
          <pre
            dir="ltr"
            tabIndex={0}
            aria-label={block.caption ?? codeLabel}
            className="overflow-x-auto rounded-lg bg-surface p-5 text-start font-mono text-body-sm text-fg"
          >
            <code>
              {highlightCode(block.code, block.language).map((token, tokenIndex) =>
                token.kind ? (
                  <span key={tokenIndex} className={codeTokenClass[token.kind]}>
                    {token.text}
                  </span>
                ) : (
                  token.text
                ),
              )}
            </code>
          </pre>
          {block.caption && (
            <figcaption className="mt-3 text-body-sm text-fg-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    case "table": {
      const captionId = `table-${index}-caption`;
      return (
        /*
         * The caption sits outside the scroll region so it stays readable on small screens.
         * The region is focusable so keyboard users can scroll to hidden columns.
         */
        <figure key={index}>
          <figcaption id={captionId} className="mb-3 text-body-sm font-semibold text-fg">
            {block.caption}
          </figcaption>
          <div
            role="region"
            tabIndex={0}
            aria-labelledby={captionId}
            className="overflow-x-auto rounded-lg border border-line"
          >
            <table aria-labelledby={captionId} className="w-full min-w-lg border-collapse text-start text-body-sm">
              <thead className="bg-surface">
                <tr>
                  {block.head.map((cell, cellIndex) => (
                    <th
                      key={cellIndex}
                      scope="col"
                      className="border-b border-line px-4 py-3 text-start font-semibold whitespace-nowrap text-fg"
                    >
                      {renderRichText(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-line last:border-b-0">
                    {row.map((cell, cellIndex) =>
                      cellIndex === 0 ? (
                        <th key={cellIndex} scope="row" className="px-4 py-3 text-start align-top font-semibold text-fg">
                          {renderRichText(cell)}
                        </th>
                      ) : (
                        <td key={cellIndex} className="px-4 py-3 align-top">
                          {renderRichText(cell)}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </figure>
      );
    }
  }
}

/**
 * Long-form article body rendered on the server as semantic HTML. A centered
 * reading column keeps lines comfortable; long words and URLs wrap instead of
 * overflowing. Contains no client JavaScript.
 */
export function CSArticleContent({ blocks, codeLabel, aside, className }: CSArticleContentProps) {
  const body = (
    <div
      className={cn(
        "mx-auto max-w-prose min-w-0 space-y-6 break-words text-body-lg text-fg-muted",
        Boolean(aside) && "lg:mx-0",
      )}
    >
      {blocks.map((block, index) => renderBlock(block, index, codeLabel))}
    </div>
  );
  return (
    <CSSection spacing="sm" className={className}>
      <Container>
        {aside ? (
          /*
           * The aside comes first in reading order; on large screens it moves to the end column.
           * `grid-cols-1` (minmax(0, 1fr)) keeps wide code and tables scrolling inside their own
           * containers instead of widening the column past the viewport.
           */
          <div className="mx-auto grid max-w-prose grid-cols-1 gap-12 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-24">
            <div className="lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:self-start">{aside}</div>
            <div className="lg:col-start-1 lg:row-start-1">{body}</div>
          </div>
        ) : (
          body
        )}
      </Container>
    </CSSection>
  );
}
