import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/layout";
import { CSCallout, CSEyebrow, CSHeading, CSSection, CSText } from "@/components/ui";
import { CSBreadcrumb, type CSBreadcrumbItem } from "@/components/site/breadcrumb";

export type CSArticleHeaderFact = {
  label: string;
  value: ReactNode;
};

type CSArticleHeaderProps = {
  breadcrumb: { label: string; items: CSBreadcrumbItem[] };
  category: string;
  title: string;
  titleId: string;
  description: string;
  /** Publication date, update date, reading time, author… Pass `<time>` elements for dates. */
  facts: CSArticleHeaderFact[];
  image: { src: string; width: number; height: number; alt: string };
  /** Optional notice, for example that the article is demonstration content. */
  notice?: string;
  className?: string;
};

/**
 * Editorial article header: breadcrumb, then the category, the page's single h1, the
 * summary and publication facts beside the cover image. Stacks on small screens.
 * The cover is the likely LCP element, so it loads eagerly with high priority.
 */
export function CSArticleHeader({
  breadcrumb,
  category,
  title,
  titleId,
  description,
  facts,
  image,
  notice,
  className,
}: CSArticleHeaderProps) {
  return (
    <CSSection spacing="sm" className={className}>
      <Container>
        <CSBreadcrumb label={breadcrumb.label} items={breadcrumb.items} />
        <header className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <CSEyebrow>{category}</CSEyebrow>
            <CSHeading id={titleId} as="h1" size="h1" className="mt-4 text-balance type-h1">
              {title}
            </CSHeading>
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-2xl">
              {description}
            </CSText>
            {facts.length > 0 && (
              <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5 border-t border-line pt-6">
                {facts.map(({ label, value }) => (
                  <div key={label}>
                    <CSText as="dt" size="label" tone="muted">
                      {label}
                    </CSText>
                    <CSText as="dd" size="label-lg" className="mt-1">
                      {value}
                    </CSText>
                  </div>
                ))}
              </dl>
            )}
            {notice && <CSCallout className="mt-8 text-body-sm">{notice}</CSCallout>}
          </div>
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1440px) 680px, (min-width: 1024px) 50vw, 100vw"
            unoptimized={image.src.endsWith(".svg")}
            className="h-auto w-full rounded-card bg-brand-subtle"
          />
        </header>
      </Container>
    </CSSection>
  );
}
