import { getLocale, getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { NotFoundView } from "@/components/site/errors/NotFoundView";

export default async function LocalizedNotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Common" });
  return <NotFoundView errorLabel={t("notFoundCode")} title={t("notFoundTitle")} description={t("notFoundDescription")} homeLabel={t("backHome")} contactLabel={t("contactUs")} homeHref={getPathname({ locale, href: "/" })} contactHref={getPathname({ locale, href: "/contact" })} />;
}
