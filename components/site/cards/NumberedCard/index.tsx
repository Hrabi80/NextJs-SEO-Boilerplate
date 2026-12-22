import { Group } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSCard, CSHeading, CSText } from "@/components/ui";

export type CSNumberedCardProps = {
  /** 1-based position, displayed as 01, 02, … */
  number: number;
  title: string;
  text: string;
  /** Short label shown opposite the number, such as a stage name. */
  label?: string;
  /** Closing line pinned to the bottom of the card. */
  note?: string;
  tone?: "brand" | "accent";
  /** `subtle` shows the number in a tinted pill; `solid` in a filled circle. */
  marker?: "subtle" | "solid";
  size?: "md" | "lg";
  cardTone?: "canvas" | "surface";
  /** Adds a hairline border, for cards on a background of the same color. */
  bordered?: boolean;
  headingAs?: "h3" | "h4";
  className?: string;
};

const markerClasses = {
  subtle: { brand: "bg-brand-subtle text-fg", accent: "bg-accent-subtle text-accent-fg" },
  solid: { brand: "bg-brand text-on-brand", accent: "bg-accent text-on-brand" },
};
const accentText = { brand: "text-link", accent: "text-accent-fg" };

/** Card with a numbered marker, a title, supporting copy and an optional closing note. */
export function CSNumberedCard({
  number,
  title,
  text,
  label,
  note,
  tone = "brand",
  marker = "subtle",
  size = "md",
  cardTone = "canvas",
  bordered = false,
  headingAs = "h3",
  className,
}: CSNumberedCardProps) {
  const large = size === "lg";
  return (
    <CSCard
      tone={cardTone}
      bordered={bordered}
      padding={large ? "lg" : "md"}
      className={cn("flex h-full flex-col", className)}
    >
      <Group wrap="nowrap" justify="space-between">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex items-center justify-center rounded-full text-label tabular-nums",
            marker === "solid" ? "size-8" : "px-3 py-1",
            markerClasses[marker][tone],
          )}
        >
          {String(number).padStart(2, "0")}
        </span>
        {label && (
          <CSText as="span" size="label-sm" tone="muted" className="uppercase ltr:tracking-wider">
            {label}
          </CSText>
        )}
      </Group>
      <CSHeading as={headingAs} size={large ? "h3" : "h4"} className={large ? "mt-8" : "mt-6"}>
        {title}
      </CSHeading>
      <CSText size={large ? "body" : "body-sm"} tone="muted" className="mt-3">
        {text}
      </CSText>
      {note && (
        <CSText size="label" className={cn("mt-auto pt-8", accentText[tone])}>
          {note}
        </CSText>
      )}
    </CSCard>
  );
}
