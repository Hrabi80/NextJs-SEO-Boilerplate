"use client";

import Link from "next/link";
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { CSArrow, CSChevron, CSMenuIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { NavigationMenuItem } from "./desktop-navigation-menu";
import { useActivePath } from "./use-active-path";
import { useDismiss } from "./use-dismiss";

/** One row of the drawer: an expandable group of destinations, or a direct link. */
export type MobileNavigationEntry =
  | { type: "menu"; label: string; items: NavigationMenuItem[] }
  | { type: "link"; label: string; href: string };

type MobileNavigationProps = {
  label: string;
  menuLabel: string;
  closeLabel: string;
  entries: MobileNavigationEntry[];
  languageSwitcher: ReactNode;
  projectButton: ReactNode;
};

const rowClass =
  "flex w-full items-center justify-between rounded-md px-3 py-3 text-start text-label-lg transition-colors hover:bg-surface";

export function MobileNavigation({
  label,
  menuLabel,
  closeLabel,
  entries,
  languageSwitcher,
  projectButton,
}: MobileNavigationProps) {
  const [open, setOpen] = useState(false);
  /* One group open at a time, identified by its label. */
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  const groupIdPrefix = useId();
  const isActive = useActivePath();

  const close = useCallback(() => {
    setOpen(false);
    setOpenGroup(null);
  }, []);
  const dismiss = useCallback(
    (reason: "outside" | "escape") => {
      close();
      if (reason === "escape") toggleRef.current?.focus();
    },
    [close],
  );
  useDismiss(rootRef, open, dismiss);

  return (
    <div ref={rootRef} className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-label={open ? closeLabel : menuLabel}
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface",
          open && "bg-surface",
        )}
      >
        <CSMenuIcon open={open} />
      </button>

      <div
        id={drawerId}
        hidden={!open}
        className="cs-popover absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-var(--cs-space-24))] overflow-y-auto rounded-card border border-line bg-elevated p-3 shadow-elevation-2"
      >
        {open && (
          <>
            <nav aria-label={label} className="grid gap-1">
              {entries.map((entry, index) => {
                if (entry.type === "link") {
                  const current = isActive(entry.href);
                  return (
                    <Link
                      key={entry.label}
                      href={entry.href}
                      onClick={close}
                      aria-current={isActive(entry.href, { exact: true }) ? "page" : undefined}
                      className={cn(rowClass, current ? "text-link" : "text-fg")}
                    >
                      {entry.label}
                    </Link>
                  );
                }
                const groupId = `${groupIdPrefix}-${index}`;
                const expanded = openGroup === entry.label;
                const containsCurrentPage = entry.items.some((item) => isActive(item.href));
                return (
                  <div key={entry.label}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={groupId}
                      onClick={() => setOpenGroup(expanded ? null : entry.label)}
                      className={cn(rowClass, containsCurrentPage ? "text-link" : "text-fg")}
                    >
                      {entry.label}
                      <CSChevron className={cn("cs-nav-chevron text-fg-muted", expanded && "is-open")} />
                    </button>
                    <div id={groupId} className="cs-collapse" data-open={expanded} inert={!expanded}>
                      <ul className="min-h-0 overflow-hidden">
                        {entry.items.map((item) => (
                          <li key={item.title}>
                            <Link
                              href={item.href}
                              onClick={close}
                              aria-current={isActive(item.href, { exact: true }) ? "page" : undefined}
                              className="group/nav-link flex items-center justify-between gap-4 rounded-md py-3 pe-3 ps-6 transition-colors hover:bg-surface focus-visible:bg-surface"
                            >
                              <span>
                                <span className="block text-label-lg text-fg">{item.title}</span>
                                <span className="mt-1 block text-body-sm text-fg-muted">{item.detail}</span>
                              </span>
                              <CSArrow className="cs-nav-link-arrow text-brand" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </nav>
            <div className="mt-3 grid gap-3 border-t border-line px-3 pb-2 pt-4">
              <div onClick={close}>{languageSwitcher}</div>
              <div onClick={close} className="grid">
                {projectButton}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
