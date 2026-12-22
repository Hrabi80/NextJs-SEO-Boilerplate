import { Group } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSCard, CSHeading, CSText } from "@/components/ui";

export type CSNumberedListItem = { title: string; text: string };
export type CSNumberedListCardProps = {
  title: string;
  /** Rendered in order and numbered 01, 02, … with alternating blue and orange numbers. */
  items: CSNumberedListItem[];
  cardTone?: "canvas" | "surface";
  className?: string;
};

/** Card holding a short titled, numbered list separated by dividers. */
export function CSNumberedListCard({
  title,
  items,
  cardTone = "canvas",
  className,
}: CSNumberedListCardProps) {
  return (
    <CSCard tone={cardTone} padding="lg" className={className}>
      <CSHeading as="h3" size="h4">
        {title}
      </CSHeading>
      <ol className="mt-6 divide-y divide-line">
        {items.map((item, index) => (
          <Group
            key={item.title}
            component="li"
            wrap="nowrap"
            align="flex-start"
            className="py-6 first:pt-0 last:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                "text-label tabular-nums",
                index % 2 === 0 ? "text-link" : "text-accent-fg",
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <CSHeading as="h4" size="h4">
                {item.title}
              </CSHeading>
              <CSText size="body-sm" tone="muted" className="mt-1">
                {item.text}
              </CSText>
            </div>
          </Group>
        ))}
      </ol>
    </CSCard>
  );
}
