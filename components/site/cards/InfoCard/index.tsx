import { Stack } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSArrow, CSCard, CSHeading, CSLink, CSText } from "@/components/ui";

export type CSInfoCardProps = {
  title: string;
  /** Body copy, one entry per paragraph. */
  paragraphs: string[];
  /** Optional follow-up link aligned to the end of the card on wide screens. */
  link?: { label: string; href: string };
  cardTone?: "canvas" | "surface";
  headingAs?: "h3" | "h4";
  className?: string;
};

/** Wide card highlighting a related topic, with short copy and an optional link. */
export function CSInfoCard({
  title,
  paragraphs,
  link,
  cardTone = "surface",
  headingAs = "h3",
  className,
}: CSInfoCardProps) {
  return (
    <CSCard
      tone={cardTone}
      padding="lg"
      className={cn("grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end", className)}
    >
      <div className="max-w-3xl">
        <CSHeading as={headingAs} size="h4">
          {title}
        </CSHeading>
        <Stack gap="sm" className="mt-4">
          {paragraphs.map((paragraph) => (
            <CSText key={paragraph} tone="muted">
              {paragraph}
            </CSText>
          ))}
        </Stack>
      </div>
      {link && (
        <CSLink href={link.href} className="inline-flex items-center gap-1 text-label-lg">
          {link.label}
          <CSArrow size={14} />
        </CSLink>
      )}
    </CSCard>
  );
}
