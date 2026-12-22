"use client";

import "./globals.css";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import { defaultLocale, isLocale, localeDirections, type Locale } from "@/lib/locales";
import { arabic, inter } from "@/lib/fonts";
import { getPathname } from "@/i18n/navigation";
import { ErrorState } from "@/components/ui/error-state/ErrorState";
import en from "@/i18n/translations/errors/en.json";
import fr from "@/i18n/translations/errors/fr.json";
import ar from "@/i18n/translations/errors/ar.json";

/* global-error replaces the root layout, so next-intl providers are unavailable here. */
const messages: Record<Locale, typeof en> = { en, fr, ar };

type GlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isLocale(params.locale) ? params.locale : defaultLocale;
  const t = messages[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html
      lang={locale}
      dir={localeDirections[locale]}
      className={`${inter.variable} ${arabic.variable}`}
    >
      <body className="min-h-screen bg-canvas text-fg">
        <title>{t.title}</title>
        <main>
          <ErrorState
            label={t.label}
            title={t.title}
            description={t.description}
            retryLabel={t.retry}
            homeLabel={t.backHome}
            actionsLabel={t.actions}
            homeHref={getPathname({ locale, href: "/" })}
            onRetry={retry}
          />
        </main>
      </body>
    </html>
  );
}
