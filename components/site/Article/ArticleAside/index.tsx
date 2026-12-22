import { CSButton, CSText } from "@/components/ui";
import { cn } from "@/lib/cn";

export type CSArticleAsideTocItem = { id: string; label: string };

type CSArticleAsideProps = {
  /** Localized accessible name for the complementary region. */
  label: string;
  /** "On this page" summary linking to the article's main sections. Hidden when empty. */
  toc: { label: string; items: CSArticleAsideTocItem[] };
  category: { label: string; value: string };
  /** Call to action, typically to the contact page. */
  cta: { kicker: string; title: string; text: string; action: { label: string; href: string } };
  className?: string;
};

const labelClass = "text-label text-fg-muted uppercase ltr:tracking-widest!";

/**
 * Article side panel: section summary with in-page links, category, and a call to action.
 * Rendered on the server; anchors work without JavaScript. Uses paragraphs instead of
 * headings so it does not interrupt the article's heading outline.
 */
export function CSArticleAside({ label, toc, category, cta, className }: CSArticleAsideProps) {
  return (
    <aside aria-label={label} className={cn("grid gap-10 border-t border-line pt-6", className)}>
      {toc.items.length > 0 && (
        <nav aria-label={toc.label}>
          <p aria-hidden="true" className={labelClass}>
            {toc.label}
          </p>
          <ol className="mt-4 grid gap-3">
            {toc.items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="text-body-sm text-fg transition-colors hover:text-link hover:underline underline-offset-4 focus-visible:rounded-xs"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div>
        <p className={labelClass}>{category.label}</p>
        <CSText size="body-lg" className="mt-2">
          {category.value}
        </CSText>
      </div>

      <div className="rounded-card bg-brand-subtle p-6">
        <p className="text-label text-fg uppercase ltr:tracking-widest!">{cta.kicker}</p>
        <p className="mt-3 text-h4 text-fg">{cta.title}</p>
        <CSText size="body-sm" className="mt-2">
          {cta.text}
        </CSText>
        <CSButton href={cta.action.href} fullWidth className="mt-6">
          {cta.action.label}
        </CSButton>
      </div>
    </aside>
  );
}
