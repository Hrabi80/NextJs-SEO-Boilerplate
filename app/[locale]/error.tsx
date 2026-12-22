"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { ErrorState } from "@/components/ui/error-state/ErrorState";

type ErrorProps = {
  error: unknown;
  retry: () => void;
};

/* Route-level boundary: the locale layout (navbar, footer, intl provider) stays mounted. */
export default function LocaleError({ error, retry }: ErrorProps) {
  const locale = useLocale();
  const t = useTranslations("Errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      label={t("label")}
      title={t("title")}
      description={t("description")}
      retryLabel={t("retry")}
      homeLabel={t("backHome")}
      actionsLabel={t("actions")}
      homeHref={getPathname({ locale, href: "/" })}
      onRetry={retry}
    />
  );
}
