"use client";

import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { useParams, useRouter as useNextRouter } from "next/navigation";
import { useCallback, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { CSCheck, CSChevron } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

import { locales, type Locale } from "@/lib/locales";
import { useDismiss } from "./use-dismiss";
import { trackEvent } from "@/lib/analytics/tracking";

type LanguageSwitcherProps = {
  locale: Locale;
  messages: {
    language: string;
    languageEnglish: string;
    languageFrench: string;
    languageArabic: string;
  };
  /** `dropdown` for the desktop bar, `list` for an always-visible row inside the mobile drawer. */
  variant?: "dropdown" | "list";
};

const localeFlags: Record<Locale, string> = {
  en: "/flags/gb.svg",
  fr: "/flags/fr.svg",
  ar: "/flags/ly.svg",
};

function Flag({ locale, eager = false }: { locale: Locale; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimization needed
    <img
      src={localeFlags[locale]}
      alt=""
      width={18}
      height={18}
      loading={eager ? "eager" : "lazy"}
      className="cs-flag"
    />
  );
}

export function LanguageSwitcher({
  locale,
  messages,
  variant = "dropdown",
}: LanguageSwitcherProps) {
  /* Resolve the current internal page and parameters to each language’s public URL. */
  const pathname = usePathname();
  const params = useParams();
  const router = useNextRouter();
  // The router has already matched the params to the current internal template.
  const href = { pathname, params } as Parameters<typeof getPathname>[0]["href"];
  const labels: Record<Locale, string> = {
    en: messages.languageEnglish,
    fr: messages.languageFrench,
    ar: messages.languageArabic,
  };
  const switchLocale = (event: MouseEvent<HTMLAnchorElement>, option: Locale) => {
    setOpen(false);
    if (!currentLocaleDiffers(option)) return;
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (!window.location.search && !window.location.hash) return;
    event.preventDefault();
    router.push(
      getPathname({ locale: option, href }) + window.location.search + window.location.hash,
    );
  };
  const currentLocaleDiffers = (option: Locale) => option !== locale;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const dismiss = useCallback((reason: "outside" | "escape") => {
    setOpen(false);
    if (reason === "escape") triggerRef.current?.focus();
  }, []);
  useDismiss(rootRef, open, dismiss);

  if (variant === "list") {
    return (
      <nav aria-label={messages.language}>
        <ul className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
          {locales.map((option) => {
            const current = option === locale;
            return (
              <li key={option}>
                <Link
                  href={href}
                  locale={option}
                  onClick={(event) => {
                    switchLocale(event, option);
                    if (currentLocaleDiffers(option))
                      trackEvent("language_change", { locale: option });
                  }}
                  aria-label={labels[option]}
                  lang={option}
                  hrefLang={option}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "flex h-10 items-center justify-center gap-2 rounded-full px-3 text-label transition-colors",
                    current ? "bg-canvas text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  <Flag locale={option} />
                  <span className="uppercase">{option}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  const focusItem = (direction: 1 | -1 | "first" | "last") => {
    const items = Array.from(
      rootRef.current?.querySelectorAll<HTMLAnchorElement>("[data-language-option]") ?? [],
    );
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLAnchorElement);
    const next =
      direction === "first"
        ? 0
        : direction === "last"
          ? items.length - 1
          : (index + direction + items.length) % items.length;
    items[next]?.focus();
  };

  const handleTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusItem(event.key === "ArrowDown" ? "first" : "last"));
    }
  };
  const handleMenuKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, 1 | -1 | "first" | "last"> = {
      ArrowDown: 1,
      ArrowUp: -1,
      Home: "first",
      End: "last",
    };
    if (event.key in keys) {
      event.preventDefault();
      focusItem(keys[event.key]);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={messages.language + ": " + labels[locale] + " " + locale}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKey}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full border px-3 text-label text-fg transition-colors",
          open
            ? "border-line-strong bg-surface"
            : "border-line bg-canvas hover:border-line-strong hover:bg-surface",
        )}
      >
        <Flag locale={locale} eager />
        <span className="uppercase">{locale}</span>
        <CSChevron size={12} className={cn("cs-nav-chevron text-fg-muted", open && "is-open")} />
      </button>

      <ul
        id={menuId}
        hidden={!open}
        onKeyDown={handleMenuKey}
        className="cs-popover absolute end-0 top-full z-50 mt-2 grid w-52 gap-1 rounded-lg border border-line bg-elevated p-1 shadow-elevation-2"
      >
        {locales.map((option) => {
          const current = option === locale;
          return (
            <li key={option}>
              <Link
                data-language-option
                href={href}
                locale={option}
                lang={option}
                hrefLang={option}
                aria-current={current ? "true" : undefined}
                onClick={(event) => {
                  switchLocale(event, option);
                  if (currentLocaleDiffers(option))
                    trackEvent("language_change", { locale: option });
                }}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-label-lg transition-colors hover:bg-surface focus-visible:bg-surface",
                  current ? "text-brand" : "text-fg",
                )}
              >
                <Flag locale={option} />
                <span className="flex-1">{labels[option]}</span>
                {current ? (
                  <CSCheck />
                ) : (
                  <span className="text-label-sm uppercase text-fg-muted">{option}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
