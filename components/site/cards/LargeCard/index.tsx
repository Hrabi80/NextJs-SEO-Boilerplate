import { cn } from "@/lib/cn";
import { CSCard, CSHeading, CSText } from "@/components/ui";

export type CSLargeCardProps = {
  /** Short pill label above the statement, such as "Our mission". */
  label: string;
  /** Main statement, rendered as a large heading. */
  title: string;
  /** Closing line pinned to the bottom of the card. */
  note?: string;
  tone?: "brand" | "accent";
  cardTone?: "canvas" | "surface";
  headingAs?: "h3" | "h4";
  className?: string;
};

const labelClasses = {
  brand: "bg-brand-subtle text-fg",
  accent: "bg-accent-subtle text-accent-fg",
};

/** Spacious card for a single headline statement with a tinted label and an optional note. */
export function CSLargeCard({
  label,
  title,
  note,
  tone = "brand",
  cardTone = "surface",
  headingAs = "h3",
  className,
}: CSLargeCardProps) {
  return (
    <CSCard tone={cardTone} className={cn("flex h-full flex-col p-8 sm:p-12", className)}>
      <span className={cn("self-start rounded-full px-3 py-1 text-label", labelClasses[tone])}>
        {label}
      </span>
      <CSHeading as={headingAs} size="h3" className="mt-8">
        {title}
      </CSHeading>
      {note && (
        <CSText size="label" tone="muted" className="mt-auto pt-10">
          {note}
        </CSText>
      )}
    </CSCard>
  );
}
