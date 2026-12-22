import { Group } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { CSLink } from "@/components/ui";

export type CSBreadcrumbItem = {
  label: ReactNode;
  href?: string;
  current?: boolean;
};

type CSBreadcrumbProps = {
  /** Localized accessible name for the breadcrumb landmark. */
  label: string;
  items: CSBreadcrumbItem[];
  className?: string;
};

/** Ordered breadcrumb trail; the current page item is not a link and carries `aria-current`. */
export function CSBreadcrumb({ label, items, className }: CSBreadcrumbProps) {
  return (
    <nav aria-label={label} className={className}>
      <Group component="ol" gap="xs" className="text-body-sm text-fg-muted">
        {items.map((item, index) => (
          <li
            key={index}
            aria-current={item.current ? "page" : undefined}
            className={index > 0 ? "flex items-center gap-2" : undefined}
          >
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <CSLink href={item.href} prefetch={false}>
                {item.label}
              </CSLink>
            ) : item.label}
          </li>
        ))}
      </Group>
    </nav>
  );
}
