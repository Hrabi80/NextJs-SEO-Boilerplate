"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type KeyboardEvent } from "react";
import { CSCloseIcon, CSErrorIcon, CSInfoIcon, CSSuccessIcon, CSWarningIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { cookieBannerChangeEvent } from "@/lib/consent/config";
import { toastStore} from "./toast-store";
import { ToastRecord, ToastVariant } from "./toast.types";

export type CSToasterProps = {
  /** Localized labels, provided by the layout. */
  labels: {
    /** Accessible name of the notification list, e.g. "Notifications". */
    region: string;
    /** Close button label, e.g. "Dismiss notification". The toast title is appended. */
    close: string;
  };
};

const variantIcons: Record<ToastVariant, { Icon: ComponentType<{ size?: number; className?: string }>; className: string }> = {
  success: { Icon: CSSuccessIcon, className: "text-brand" },
  error: { Icon: CSErrorIcon, className: "text-danger" },
  warning: { Icon: CSWarningIcon, className: "text-accent-fg" },
  info: { Icon: CSInfoIcon, className: "text-fg-muted" },
};

/** Exit animation length plus margin: removes the toast even if `animationend` never fires. */
const EXIT_FALLBACK_MS = 400;

type CSToastProps = { toast: ToastRecord; paused: boolean; closeLabel: string };

/** One notification: icon, title, optional description, close button, auto-dismiss timer. */
export function CSToast({ toast: record, paused, closeLabel }: CSToastProps) {
  const { id, variant, title, description, duration, leaving } = record;
  const remaining = useRef(duration);
  const { Icon, className: iconClassName } = variantIcons[variant];

  /* Count down only while visible and not paused; keep the remaining time across pauses. */
  useEffect(() => {
    if (leaving || paused || !Number.isFinite(remaining.current)) return;
    const startedAt = performance.now();
    const timer = setTimeout(() => toastStore.dismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
    };
  }, [id, leaving, paused]);

  useEffect(() => {
    if (!leaving) return;
    const fallback = setTimeout(() => toastStore.remove(id), EXIT_FALLBACK_MS);
    return () => clearTimeout(fallback);
  }, [id, leaving]);

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === "Escape") toastStore.dismiss(id);
  };

  return (
    <li
      className="cs-toast"
      data-toast-id={id}
      data-variant={variant}
      data-leaving={leaving || undefined}
      onKeyDown={handleKeyDown}
      onAnimationEnd={(event) => {
        if (leaving && event.target === event.currentTarget && event.animationName === "cs-toast-exit") {
          toastStore.remove(id);
        }
      }}
    >
      <div className="flex items-start gap-3 rounded-lg border border-line bg-elevated p-4 text-fg shadow-elevation-2">
        <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-full", variant === "success" && "bg-brand-subtle")}>
          <Icon size={20} className={iconClassName} />
        </span>
        <div className="min-w-0 flex-1 break-words">
          <p className="text-label-lg text-fg">{title}</p>
          {description && <p className="mt-1 text-body-sm text-fg-muted">{description}</p>}
        </div>
        <button
          type="button"
          aria-label={`${closeLabel}: ${title}`}
          onClick={() => toastStore.dismiss(id)}
          className="-me-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface hover:text-fg"
        >
          <CSCloseIcon size={16} />
        </button>
      </div>
    </li>
  );
}

function ToastList({ toasts, labels }: { toasts: readonly ToastRecord[]; labels: CSToasterProps["labels"] }) {
  const [hovered, setHovered] = useState(false);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  // A focused toast can be removed without a blur event. Its id then drops out of the list.
  const paused = hovered || toasts.some((item) => item.id === focusedId);

  return (
    <ol
      aria-label={labels.region}
      className="grid gap-2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => setFocusedId(Number(event.target.closest<HTMLElement>("[data-toast-id]")?.dataset.toastId))}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          setFocusedId(null);
        }
      }}
    >
      {toasts.map((item) => (
        <CSToast key={item.id} toast={item} paused={paused} closeLabel={labels.close} />
      ))}
    </ol>
  );
}

/**
 * Renders every toast. Mount once per root layout. Fixed at the bottom-right corner (also on
 * RTL pages), full width at the bottom on small screens, lifted above the cookie
 * banner when they would overlap. Screen readers are told about new toasts through two
 * persistent live regions: polite for success/info/warning, assertive for errors.
 */
export function CSToaster({ labels }: CSToasterProps) {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getServerSnapshot);
  const rootRef = useRef<HTMLDivElement>(null);
  const politeRef = useRef<HTMLDivElement>(null);
  const assertiveRef = useRef<HTMLDivElement>(null);
  const lastAnnounced = useRef(0);
  const hasToasts = toasts.length > 0;

  /* Announce new toasts. Writing to the DOM avoids an extra render. */
  useEffect(() => {
    const fresh = toasts.filter((item) => item.id > lastAnnounced.current && !item.leaving);
    if (fresh.length === 0) return;
    lastAnnounced.current = fresh[fresh.length - 1].id;
    const announce = (region: HTMLDivElement | null, urgent: boolean) => {
      if (!region) return;
      const text = fresh
        .filter((item) => (item.variant === "error") === urgent)
        .map((item) => [item.title, item.description].filter(Boolean).join(". "))
        .join(" ");
      // Change the DOM text even when consecutive announcements have identical content.
      if (text) region.textContent = region.textContent === text ? `${text}\u00a0` : text;
      else if (region.textContent) region.textContent = "";
    };
    announce(politeRef.current, false);
    announce(assertiveRef.current, true);
  }, [toasts]);

  /* Stay clear of the cookie banner while toasts are visible. */
  useEffect(() => {
    const root = rootRef.current;
    if (!hasToasts || !root) return;
    let banner: HTMLElement | null = null;
    let offset = 0;
    const update = () => {
      let nextOffset = 0;
      if (banner) {
        const bannerBox = banner.getBoundingClientRect();
        const rootBox = root.getBoundingClientRect();
        if (bannerBox.left < rootBox.right && bannerBox.right > rootBox.left) {
          nextOffset = Math.max(0, window.innerHeight - bannerBox.top);
        }
      }
      if (nextOffset === offset) return;
      offset = nextOffset;
      root.style.setProperty("--cs-toast-offset", `${offset}px`);
    };
    const resizeObserver = new ResizeObserver(update);
    const observeBanner = (nextBanner: HTMLElement | null) => {
      resizeObserver.disconnect();
      banner = nextBanner;
      if (banner) {
        resizeObserver.observe(banner, { box: "border-box" });
        window.addEventListener("resize", update);
      } else {
        window.removeEventListener("resize", update);
      }
      update();
    };
    const handleBannerChange = (event: Event) => observeBanner((event as CustomEvent<HTMLElement | null>).detail);
    window.addEventListener(cookieBannerChangeEvent, handleBannerChange);
    observeBanner(document.querySelector<HTMLElement>("[data-cs-cookie-banner]"));
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener(cookieBannerChangeEvent, handleBannerChange);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--cs-toast-offset");
    };
  }, [hasToasts]);

  return (
    <div ref={rootRef} className="cs-toaster">
      <div ref={politeRef} role="status" aria-live="polite" aria-atomic="true" className="sr-only" />
      <div ref={assertiveRef} role="alert" aria-atomic="true" className="sr-only" />
      {hasToasts && <ToastList toasts={toasts} labels={labels} />}
    </div>
  );
}
