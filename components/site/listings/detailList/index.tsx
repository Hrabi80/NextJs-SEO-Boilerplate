import type { ReactNode } from "react";
import { CSText } from "@/components/ui";
import { cn } from "@/lib/cn";

export type CSDetailListItem = { label: string; value: ReactNode };

type CSDetailListProps = {
  /** Optional uppercase label above the list. */
  title?: string;
  items: CSDetailListItem[];
  className?: string;
};

/** Label/value pairs (contact details, facts) as a description list separated by hairlines. */
export function CSDetailList({ title, items, className }: CSDetailListProps) {
  return (
    <div className={cn("rounded-card bg-surface p-6 sm:p-8", className)}>
      {title && (
        <CSText size="label" className="mb-4 uppercase ltr:tracking-wider">
          {title}
        </CSText>
      )}
      <dl className="divide-y divide-line">
        {items.map(({ label, value }) => (
          <div key={label} className="py-4 first:pt-0 last:pb-0">
            <CSText as="dt" size="label" tone="muted">
              {label}
            </CSText>
            <CSText as="dd" className="mt-1 break-words">
              {value}
            </CSText>
          </div>
        ))}
      </dl>
    </div>
  );
}
