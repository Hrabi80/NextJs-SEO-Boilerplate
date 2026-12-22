import { cn } from "@/lib/cn";
import { CSHeading, CSEyebrow, CSText } from "@/components/ui/primitives";

export type CSTitleContentProps = {
  title: string;
  kicker?: string;
  intro?: string;
  /** Heading level for document structure; visual size stays the same. */
  headingAs?: "h1" | "h2" | "h3";
  /** Lets the parent section reference the heading via `aria-labelledby`. */
  titleId?: string;
  className?: string;
};

/** Section intro: kicker and title on one side, supporting copy on the other on wide screens. */
export function CSTitleContent({
  title,
  kicker,
  intro,
  headingAs = "h2",
  titleId,
  className,
}: CSTitleContentProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16", className)}>
      <div>
        {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
        <CSHeading id={titleId} as={headingAs} size="h1" className="mt-4 text-balance">
          {title}
        </CSHeading>
      </div>
      {intro && (
        <CSText size="body-lg" tone="muted">
          {intro}
        </CSText>
      )}
    </div>
  );
}
