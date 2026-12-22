"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CSButton, CSChip } from "@/components/ui";
import { CSArticleEmptyState } from "../ArticleGridSection/empty-state";

export type CSArticleFilterOption = {
  /** Matches the `data-filter-value` of the list items; the first option shows everything. */
  value: string;
  label: string;
  /** Number of items in this option, known on the server. Zero shows the empty state. */
  count: number;
  /** Localized result summary announced to screen readers, such as "2 articles". */
  status: string;
};

type CSArticleFilterProps = {
  /** Localized accessible name for the group of filter buttons. */
  label: string;
  /** Filter options. The first one is "All" and is selected initially. */
  options: CSArticleFilterOption[];
  emptyState: { title: string; text: string; actionLabel: string };
  /** Server-rendered list whose items carry `data-filter-value`, such as `CSArticleGrid`. */
  children: ReactNode;
};

/**
 * Category filter for a server-rendered list. Every item is in the initial HTML, so the
 * full listing stays crawlable and works without JavaScript; the filter only toggles the
 * `hidden` attribute of non-matching items. It adds no URLs or query strings.
 */
export function CSArticleFilter({ label, options, emptyState, children }: CSArticleFilterProps) {
  const allValue = options[0]?.value;
  const [active, setActive] = useState(allValue);
  const [announcement, setAnnouncement] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === active) ?? options[0];
  const isEmpty = current?.count === 0;

  useEffect(() => {
    listRef.current?.querySelectorAll<HTMLElement>("[data-filter-value]").forEach((item) => {
      item.hidden = active !== allValue && item.dataset.filterValue !== active;
    });
  }, [active, allValue]);

  const select = (option: CSArticleFilterOption) => {
    setActive(option.value);
    setAnnouncement(option.status);
  };

  /* The empty state disappears with this action, so focus moves to the "All" filter. */
  const showAll = () => {
    if (options[0]) select(options[0]);
    groupRef.current?.querySelector("button")?.focus();
  };

  return (
    <>
      <div ref={groupRef} role="group" aria-label={label} className="mb-10 flex flex-wrap gap-2 sm:gap-3 lg:mb-12">
        {options.map((option) => (
          <CSChip key={option.value} selected={option.value === active} onClick={() => select(option)}>
            {option.label}
          </CSChip>
        ))}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div ref={listRef} hidden={isEmpty}>
        {children}
      </div>
      {isEmpty && (
        <CSArticleEmptyState
          title={emptyState.title}
          text={emptyState.text}
          action={
            <CSButton variant="secondary" className="mt-8" onClick={showAll}>
              {emptyState.actionLabel}
            </CSButton>
          }
        />
      )}
    </>
  );
}
