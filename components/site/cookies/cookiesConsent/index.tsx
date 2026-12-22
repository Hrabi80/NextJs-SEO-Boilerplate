"use client";

import { useEffect, useState } from "react";
import { cookieBannerChangeEvent, cookieConfig, isConsentInterfaceEnabled } from "@/lib/consent/config";
import {
  acceptOptionalCookies,
  readConsentPreferences,
  rejectOptionalCookies,
  saveConsentPreferences,
  withdrawConsent,
} from "@/lib/consent/storage";
import type { ConsentCategory, ConsentPreferences } from "@/lib/consent/types";

export type CookieConsentLabels = {
  title: string;
  intro: string;
  necessary: string;
  necessaryDescription: string;
  functional: string;
  functionalDescription: string;
  analytics: string;
  analyticsDescription: string;
  marketing: string;
  marketingDescription: string;
  acceptAll: string;
  rejectAll: string;
  customize: string;
  save: string;
  close: string;
  settings: string;
  withdraw: string;
  preview: string;
};

type Props = { labels: CookieConsentLabels };
type PanelMode = "notice" | "preferences";
const settingsEvent = "co-scaling:cookie-settings";

function notifyBannerChange(banner: HTMLElement | null) {
  window.dispatchEvent(new CustomEvent(cookieBannerChangeEvent, { detail: banner }));
}

export function CookieConsent({ labels }: Props) {
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState(false);
  const [hasDecision, setHasDecision] = useState(false);
  const [mode, setMode] = useState<PanelMode>("notice");
  const [preferences, setPreferences] = useState<ConsentPreferences>({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });

  // Read browser-only consent state after hydration to keep the server and first client render consistent.
  /* eslint-disable react-hooks/set-state-in-effect -- This one-time hydration sync must update UI from localStorage and the URL. */
  useEffect(() => {
    const stored = readConsentPreferences();
    const isPreview =
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(window.location.search).get("cookiePreview") === "1";
    setPreview(isPreview);
    if (stored) setPreferences(stored.preferences);
    setHasDecision(Boolean(stored));
    setVisible(isPreview || (isConsentInterfaceEnabled && !stored));

    const openSettings = () => {
      setMode("preferences");
      setVisible(true);
    };
    window.addEventListener(settingsEvent, openSettings);
    return () => window.removeEventListener(settingsEvent, openSettings);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!visible) return null;

  const save = (next: ConsentPreferences) => {
    saveConsentPreferences(next);
    setPreferences(next);
    setHasDecision(true);
    setVisible(false);
  };
  const choose = (action: typeof acceptOptionalCookies) => {
    const stored = action();
    setPreferences(stored.preferences);
    setHasDecision(true);
    setVisible(false);
  };
  const toggle = (category: ConsentCategory) => {
    setPreferences((current) => ({ ...current, [category]: !current[category] }));
  };
  const activeCategories = cookieConfig.consent.activeCategories;
  const descriptions: Record<ConsentCategory, string> = {
    necessary: labels.necessaryDescription,
    functional: labels.functionalDescription,
    analytics: labels.analyticsDescription,
    marketing: labels.marketingDescription,
  };
  const names: Record<ConsentCategory, string> = {
    necessary: labels.necessary,
    functional: labels.functional,
    analytics: labels.analytics,
    marketing: labels.marketing,
  };

  return (
    <aside
      ref={notifyBannerChange}
      aria-label={labels.title}
      data-cs-cookie-banner
      className="fixed inset-x-3 bottom-3 z-30 mx-auto max-h-[85dvh] w-auto max-w-sm overflow-y-auto rounded-card border border-line bg-elevated p-4 text-fg shadow-elevation-2 md:inset-x-auto md:end-5 md:bottom-5 md:mx-0 md:w-[min(24rem,calc(100vw-2.5rem))] md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-label-lg font-semibold">{labels.title}</h2>
        <div className="flex items-center gap-2">
          {preview ? <span className="text-label-sm text-fg-muted">DEV</span> : null}
          <button
            type="button"
            aria-label={labels.close}
            onClick={() => setVisible(false)}
            className="inline-flex size-10 items-center justify-center rounded-full text-fg-muted focus-visible:shadow-focus"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </div>
      <p className="mt-2 text-body-sm text-fg-muted">{labels.intro}</p>
      {preview ? <p className="mt-2 text-label-sm text-fg-muted">{labels.preview}</p> : null}

      {mode === "preferences" ? (
        <fieldset className="mt-4 grid gap-3 border-0 p-0">
          <legend className="sr-only">{labels.title}</legend>
          {activeCategories.map((category) => (
            <label key={category} className="flex items-start gap-3 text-body-sm">
              <input
                type="checkbox"
                checked={category === "necessary" || preferences[category]}
                disabled={category === "necessary"}
                onChange={() => toggle(category)}
                className="mt-1 size-4 accent-brand focus-visible:shadow-focus"
              />
              <span>
                <span className="block font-semibold">{names[category]}</span>
                <span className="block text-fg-muted">{descriptions[category]}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => choose(acceptOptionalCookies)}
          className="min-h-11 rounded-full bg-brand px-3 text-label font-semibold text-on-brand focus-visible:shadow-focus"
        >
          {labels.acceptAll}
        </button>
        <button
          type="button"
          onClick={() => choose(rejectOptionalCookies)}
          className="min-h-11 rounded-full border border-line-strong bg-canvas px-3 text-label font-semibold text-fg focus-visible:shadow-focus"
        >
          {labels.rejectAll}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        {mode === "notice" ? (
          <button
            type="button"
            onClick={() => setMode("preferences")}
            className="min-h-10 rounded-sm text-label text-link underline-offset-4 hover:underline focus-visible:shadow-focus"
          >
            {labels.customize}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => save(preferences)}
            className="min-h-10 rounded-sm text-label text-link underline-offset-4 hover:underline focus-visible:shadow-focus"
          >
            {labels.save}
          </button>
        )}
        {hasDecision ? (
          <button
            type="button"
            onClick={() => {
              setPreferences(withdrawConsent().preferences);
              setHasDecision(true);
              setVisible(false);
            }}
            className="min-h-10 rounded-sm text-label text-fg-muted underline-offset-4 hover:underline focus-visible:shadow-focus"
          >
            {labels.withdraw}
          </button>
        ) : null}
      </div>
    </aside>
  );
}

export function CookieSettingsButton({ label }: { label: string }) {
  if (!isConsentInterfaceEnabled) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(settingsEvent))}
      className="text-label-sm text-fg-inverse-muted transition-colors hover:text-fg-inverse focus-visible:rounded-xs focus-visible:shadow-focus"
    >
      {label}
    </button>
  );
}
