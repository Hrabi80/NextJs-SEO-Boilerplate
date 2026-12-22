import { Group } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSArrow } from "@/components/ui";

export type CSFlowChipsProps = {
  /** Stage labels, rendered in order and joined by arrows (arrows mirror under RTL). */
  items: string[];
  /** Wraps the band in a bordered white card, for use on its own as a section aside. */
  framed?: boolean;
  className?: string;
};

/** Tinted band showing a short, ordered flow of labeled stages, e.g. CMS → API → Website. */
export function CSFlowChips({ items, framed = false, className }: CSFlowChipsProps) {
  const band = (
    <Group component="ol" justify="center" gap="xs" className="rounded-lg bg-brand-subtle p-4">
      {items.map((item, index) => (
        <Group key={item} component="li" wrap="nowrap" gap="xs">
          {index > 0 && <CSArrow size={14} className="text-link" />}
          <span className="rounded-sm border border-line bg-canvas px-3 py-2 text-label text-link">
            {item}
          </span>
        </Group>
      ))}
    </Group>
  );

  if (!framed) return <div className={className}>{band}</div>;
  return (
    <div className={cn("rounded-card border border-line bg-canvas p-8", className)}>{band}</div>
  );
}
