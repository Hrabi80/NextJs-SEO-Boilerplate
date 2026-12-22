import { Group, Stack } from "@/components/ui/layout";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { CSArrow, CSHeading, CSKicker, CSLogo, CSText } from "@/components/ui";

export type CSDefaultCardProps = {
  title: string;
  href: string;
  linkLabel: string;
  headingAs?: "h2" | "h3" | "h4";
  eyebrow?: string;
  description?: string;
  tags?: string[];
  image?: string;
  media?: ReactNode;
  mediaPlaceholder?: { title: string; hint: string };
  prefetch?: boolean;
  className?: string;
};

export function CSDefaultCard({
  title,
  href,
  linkLabel,
  headingAs = "h2",
  eyebrow,
  description,
  tags = [],
  image,
  media,
  mediaPlaceholder,
  prefetch,
  className,
}: CSDefaultCardProps) {
  const cardMedia =
    media ??
    (image ? (
      <Image
        src={image}
        alt=""
        fill
        unoptimized
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover"
      />
    ) : mediaPlaceholder ? (
      <Stack gap="xs" align="center" justify="center" className="h-full text-center">
        <CSLogo size={20} title="" />
        <CSText size="label-sm" tone="fg">
          {mediaPlaceholder.title}
        </CSText>
        <CSText size="label-sm" tone="fg">
          {mediaPlaceholder.hint}
        </CSText>
      </Stack>
    ) : null);

  return (
    <Stack
      component="article"
      gap={0}
      className={cn(
        "h-full overflow-hidden rounded-card border border-line bg-elevated",
        className,
      )}
    >
      {cardMedia && (
        <div className="relative aspect-[2/1] overflow-hidden bg-brand-subtle">{cardMedia}</div>
      )}
      <Stack gap={0} className="flex-1 p-6">
        {eyebrow && <CSKicker className="text-label-sm">{eyebrow}</CSKicker>}
        <CSHeading as={headingAs} size="h4" className={eyebrow ? "mt-2" : undefined}>
          {title}
        </CSHeading>
        {description && (
          <CSText size="body-sm" tone="muted" className="mt-2">
            {description}
          </CSText>
        )}
        {tags.length > 0 && (
          <Group component="ul" align="stretch" gap="xs" className="mt-4">
            {tags.map((tag) => (
              <li key={tag}>
                <span className="inline-flex rounded-full bg-control px-3 py-1 text-label-sm text-fg">
                  {tag}
                </span>
              </li>
            ))}
          </Group>
        )}
        <Link
          href={href}
          prefetch={prefetch}
          className="mt-auto inline-flex items-center gap-1 pt-4 text-label text-link hover:underline underline-offset-4 focus-visible:rounded-xs"
        >
          {linkLabel}
          <span className="sr-only">: {title}</span>
          <CSArrow size={14} />
        </Link>
      </Stack>
    </Stack>
  );
}
