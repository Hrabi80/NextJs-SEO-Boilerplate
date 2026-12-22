import type { ReactNode } from "react";
import { CSHeading, CSKicker, CSText } from "@/components/ui";
import { CSBreadcrumb, type CSBreadcrumbItem } from "@/components/site/breadcrumb";

export type CSInformativeHeaderBreadcrumb = CSBreadcrumbItem;

export type CSInformativeHeaderFact = {
  label: string;
  value: ReactNode;
};

type CSInformativeHeaderProps = {
  breadcrumbLabel: string;
  breadcrumbs: CSInformativeHeaderBreadcrumb[];
  eyebrow: ReactNode;
  title: ReactNode;
  description: ReactNode;
  facts?: CSInformativeHeaderFact[];
};

export function CSInformativeHeader({
  breadcrumbLabel,
  breadcrumbs,
  eyebrow,
  title,
  description,
  facts = [],
}: CSInformativeHeaderProps) {
  return (
    <header>
      <CSBreadcrumb label={breadcrumbLabel} items={breadcrumbs} />
      <CSKicker className="mt-6 text-label uppercase">{eyebrow}</CSKicker>
      <CSHeading as="h1" size="display-md" className="mt-6 text-h2 sm:text-h1 lg:text-display-md">
        {title}
      </CSHeading>
      <CSText size="body-lg" tone="muted" className="mt-6 max-w-4xl">
        {description}
      </CSText>
      {facts.length > 0 && (
        <dl className="mt-10 grid grid-cols-2 gap-6 sm:flex sm:flex-wrap md:mt-12 md:gap-x-16">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <CSText as="dt" size="label" tone="muted">
                {label}
              </CSText>
              <CSText as="dd" className="mt-2">
                {value}
              </CSText>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
