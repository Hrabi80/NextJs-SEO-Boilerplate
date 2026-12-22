import {
  CSAccordionItem,
  CSEyebrow,
  CSHeading,
  CSSection,
  CSText,
} from "@/components/ui";
import { Container } from "@/components/ui/layout";

export type FaqItem = { question: string; answer: string };
export type FaqProps = {
  title: string;
  items: FaqItem[];
  /** Unique id linking the section landmark to its heading; also groups the accordion items. */
  titleId: string;
  kicker?: string;
  intro?: string;
  className?: string;
};

/**
 * Surface section with a title block and an accordion of questions.
 * Uses native `<details>`: no client JavaScript, and every answer stays in the server-rendered HTML.
 * Items share a `name`, so opening one closes the others. The first item starts open.
 */
export function Faq({ title, items, titleId, kicker, intro, className }: FaqProps) {
  if (items.length === 0) return null;

  return (
    <CSSection spacing="md" tone="surface" aria-labelledby={titleId} className={className}>
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
          <CSHeading id={titleId} as="h2" size="h1" className="mt-4 text-balance">
            {title}
          </CSHeading>
          {intro && (
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-md">
              {intro}
            </CSText>
          )}
        </div>
        <div>
          {items.map((item, index) => (
            <CSAccordionItem
              key={item.question}
              title={item.question}
              name={titleId}
              defaultOpen={index === 0}
            >
              {item.answer}
            </CSAccordionItem>
          ))}
        </div>
      </Container>
    </CSSection>
  );
}
