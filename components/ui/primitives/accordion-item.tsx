import { Group } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSChevron } from "../icons";
import { CSHeading } from "./heading";
import { CSText } from "./text";

export type CSAccordionItemProps = {
  /** Always-visible trigger text, e.g. a question. */
  title: string;
  /** Revealed content, e.g. an answer. Plain strings render as muted body text. */
  children: ReactNode;
  /** Items sharing a name form an exclusive group: opening one closes the others. */
  name?: string;
  defaultOpen?: boolean;
  /** Heading level for document structure; visual size stays the same. */
  headingAs?: "h2" | "h3" | "h4";
  className?: string;
};

/**
 * Native `<details>` disclosure: no client JavaScript, keyboard accessible,
 * and the content stays in the server-rendered HTML even while closed.
 */
export function CSAccordionItem({
  title,
  children,
  name,
  defaultOpen = false,
  headingAs = "h3",
  className,
}: CSAccordionItemProps) {
  return (
    <details name={name} open={defaultOpen} className={cn("group border-b border-line", className)}>
      <Group
        component="summary"
        wrap="nowrap"
        justify="space-between"
        gap="lg"
        className="cursor-pointer list-none py-6 [&::-webkit-details-marker]:hidden"
      >
        <CSHeading as={headingAs} size="h4">
          {title}
        </CSHeading>
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-control text-fg transition-colors group-open:bg-brand-subtle"
        >
          <CSChevron size={16} className="transition-transform group-open:rotate-180" />
        </span>
      </Group>
      <div className="-mt-2 pb-6 pe-15">
        {typeof children === "string" ? <CSText tone="muted">{children}</CSText> : children}
      </div>
    </details>
  );
}
