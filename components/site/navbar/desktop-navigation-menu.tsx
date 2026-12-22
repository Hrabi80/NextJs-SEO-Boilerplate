"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";
import { CSArrow, CSChevron } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useActivePath } from "./use-active-path";
import { useDismiss } from "./use-dismiss";

export type NavigationMenuItem = { title: string; detail: string; href: string };
type DesktopNavigationMenuProps = {
  label: string;
  intro: string;
  items: NavigationMenuItem[];
  /** Optional call to action under the intro, such as the project button in Services. */
  action?: ReactNode;
  openDelay: number;
  closeDelay: number;
};

/** Hover- and click-driven navigation panel with an intro column and a list of destinations. */
export function DesktopNavigationMenu({
  label,
  intro,
  items,
  action,
  openDelay,
  closeDelay,
}: DesktopNavigationMenuProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const isActive = useActivePath();
  const activeItems = items.filter((item) => isActive(item.href));
  const containsCurrentPage = activeItems.length > 0;
  /* Several entries may share one destination; highlight an entry only when it is the match. */
  const highlighted = activeItems.length === 1 ? activeItems[0] : undefined;

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  // Hover intent: a short pause before opening avoids flicker when the pointer
  // crosses the bar; a longer pause before closing forgives diagonal movement.
  const openSoon = () => {
    clearTimer();
    if (!open) timer.current = setTimeout(() => setOpen(true), openDelay);
  };
  const closeSoon = () => {
    clearTimer();
    if (open) timer.current = setTimeout(() => setOpen(false), closeDelay);
  };
  const close = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(false);
  }, []);
  const dismiss = useCallback(
    (reason: "outside" | "escape") => {
      close();
      if (reason === "escape") triggerRef.current?.focus();
    },
    [close],
  );

  useDismiss(rootRef, open, dismiss);
  useEffect(() => clearTimer, []);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
  };

  return (
    <div ref={rootRef} onMouseEnter={openSoon} onMouseLeave={closeSoon} onBlur={handleBlur}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          clearTimer();
          setOpen((current) => !current);
        }}
        className={cn(
          "flex items-center gap-1 rounded-full px-3 py-2 text-label-lg transition-colors hover:bg-surface",
          open && "bg-surface",
          containsCurrentPage ? "text-link" : "text-fg hover:text-fg",
        )}
      >
        {label}
        <CSChevron className={cn("cs-nav-chevron text-fg-muted", open && "is-open")} />
      </button>

      <div
        id={panelId}
        aria-label={label}
        role="region"
        hidden={!open}
        className="cs-popover cs-hover-bridge absolute inset-x-0 top-full mt-2 rounded-card border border-line bg-elevated p-5 shadow-elevation-2 md:p-8"
      >
        {open && (
          <div className="grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]">
            <div className="flex flex-col justify-between gap-6 rounded-lg bg-surface p-6">
              <div>
                <p className="text-label text-accent-fg">{label}</p>
                <p className="mt-3 max-w-sm text-h4 text-fg">{intro}</p>
              </div>
              {action && (
                <div className="self-start" onClick={close}>
                  {action}
                </div>
              )}
            </div>
            <ul className="grid content-start gap-1 sm:grid-cols-2">
              {items.map((item) => {
                const current = isActive(item.href, { exact: true });
                return (
                  <li key={item.title}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "group/nav-link flex items-start justify-between gap-4 rounded-md p-4 transition-colors hover:bg-surface focus-visible:bg-surface",
                        item === highlighted && "bg-surface",
                      )}
                    >
                      <span>
                        <span className="block text-label-lg text-fg transition-colors group-hover/nav-link:text-brand">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-body-sm text-fg-muted">{item.detail}</span>
                      </span>
                      <CSArrow className="cs-nav-link-arrow mt-0.5 text-brand" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
