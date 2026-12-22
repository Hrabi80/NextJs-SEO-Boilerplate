import { Stack } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSHeading, CSKicker, CSText } from "@/components/ui";
import { Container } from "@/components/ui/layout";

export type LegalSection = {
  id: string;
  label: string;
};

type LegalLayoutProps = {
  kicker: string;
  title: string;
  intro: string;
  lastUpdated: string;
  toc: string;
  sections: LegalSection[];
  children: ReactNode;
};

export function LegalLayout({
  kicker,
  title,
  intro,
  lastUpdated,
  toc,
  sections,
  children,
}: LegalLayoutProps) {
  return (
    <Container size="lg" className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl">
        {/* Page header */}
        <header className="mb-12 max-w-2xl">
          <CSKicker>{kicker}</CSKicker>
          <CSHeading as="h1" size="display-md" className="mt-4">
            {title}
          </CSHeading>
          <CSText size="body-lg" tone="muted" className="mt-6">
            {intro}
          </CSText>
          <p className="mt-4 text-label text-fg-muted">{lastUpdated}</p>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16 xl:gap-20">
          {/* Main content */}
          <div>{children}</div>

          {/* Table of contents — sticky on desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-8">
              <p className="mb-4 text-label-lg text-fg">{toc}</p>
              <nav aria-label={toc}>
                <Stack component="ol" gap="xs">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className={cn(
                          "group flex items-start gap-3 text-label text-fg-muted transition-colors hover:text-fg focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-link",
                        )}
                      >
                        <span className="mt-0.5 shrink-0 text-fg-muted">{index + 1}.</span>
                        <span className="group-hover:underline">{section.label}</span>
                      </a>
                    </li>
                  ))}
                </Stack>
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </Container>
  );
}

type LegalSectionBlockProps = {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
};

export function LegalSectionBlock({ id, title, children, className }: LegalSectionBlockProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(
        "mb-12 scroll-mt-8 border-t border-line pt-10 first:border-t-0 first:pt-0",
        className,
      )}
    >
      <CSHeading as="h2" size="h3" id={`${id}-heading`} className="mb-6">
        {title}
      </CSHeading>
      <Stack>{children}</Stack>
    </section>
  );
}

export function LegalParagraph({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <CSText size="body" tone="muted" className={className}>
      {children}
    </CSText>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <Stack component="ul" gap="xs" className="ps-4">
      {items.map((item, i) => (
        <li
          key={i}
          className="relative text-body text-fg-muted before:absolute before:start-[-1rem] before:content-['–']"
        >
          {item}
        </li>
      ))}
    </Stack>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return (
    <CSHeading as="h3" size="h4" className="mt-6 mb-2">
      {children}
    </CSHeading>
  );
}

export function LegalNotice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-line bg-surface px-5 py-4">
      <CSText size="body-sm" tone="muted" className="font-medium">
        {children}
      </CSText>
    </div>
  );
}

export function LegalDefinitionRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[180px_minmax(0,1fr)]">
      <CSText size="body-sm" tone="muted" className="font-medium">
        {label}
      </CSText>
      <CSText size="body-sm" tone="muted">
        {value}
      </CSText>
    </div>
  );
}
