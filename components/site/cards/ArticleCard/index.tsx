import Image from "next/image";
import Link from "next/link";
import { CSArrow, CSHeading, CSText } from "@/components/ui";
import { cn } from "@/lib/cn";

export type CSArticleCardImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** `cover` crops to fill the frame; `contain` shows the whole image on the brand background. */
  fit?: "cover" | "contain";
};

export type CSArticleCardProps = {
  href: string;
  title: string;
  description: string;
  image: CSArticleCardImage;
  /** Machine-readable ISO date and its already-localized label. */
  date: { dateTime: string; label: string };
  category: string;
  /** Localized, already-formatted duration such as "6 min read". */
  readingTime: string;
  /** Visible call to action, such as "Read article". The title link carries the accessible name. */
  actionLabel: string;
  /** Optional status label shown over the image, such as "Demo". */
  badge?: string;
  headingAs?: "h2" | "h3";
  prefetch?: boolean;
  sizes?: string;
  className?: string;
};

/**
 * Editorial article card: cover image, date · category · reading time, title, summary.
 * The title link is stretched over the whole card, so the card is a single focus target
 * with no nested interactive elements. The action label is visual reinforcement only.
 */
export function CSArticleCard({
  href,
  title,
  description,
  image,
  date,
  category,
  readingTime,
  actionLabel,
  badge,
  headingAs = "h2",
  prefetch,
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  className,
}: CSArticleCardProps) {
  return (
    <article className={cn("group/article relative flex h-full flex-col", className)}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-brand-subtle">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          unoptimized={image.src.endsWith(".svg")}
          className={cn(
            "transition-transform duration-slow ease-out motion-safe:group-hover/article:scale-[1.03]",
            image.fit === "contain" ? "object-contain p-5" : "object-cover",
          )}
        />
        {badge && (
          <span className="absolute start-4 top-4 rounded-full bg-canvas px-3 py-1 text-label-sm text-fg">
            {badge}
          </span>
        )}
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-label-sm text-fg-muted uppercase">
        <time dateTime={date.dateTime}>{date.label}</time>
        <span aria-hidden="true">·</span>
        <span>{category}</span>
        <span aria-hidden="true">·</span>
        <span>{readingTime}</span>
      </p>

      <CSHeading as={headingAs} size="h4" className="mt-3 text-balance">
        <Link
          href={href}
          prefetch={prefetch}
          className="transition-colors duration-fast group-hover/article:text-link focus-visible:outline-none after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:after:shadow-focus"
        >
          {title}
        </Link>
      </CSHeading>

      <CSText size="body-sm" tone="muted" className="mt-3">
        {description}
      </CSText>

      <span
        aria-hidden="true"
        className="mt-auto inline-flex items-center gap-1 pt-5 text-label text-link uppercase"
      >
        {actionLabel}
        <CSArrow size={14} />
      </span>
    </article>
  );
}
