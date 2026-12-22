import "./globals.css";
import { defaultLocale } from "@/lib/locales";
import { getPathname } from "@/i18n/navigation";
import { NotFoundView } from "@/components/site/errors/NotFoundView";

export default async function GlobalNotFound() {
  const common = (await import(`@/i18n/translations/common/${defaultLocale}.json`)).default;
  return (
    <html lang={defaultLocale}>
      <body>
        <main className="min-h-screen bg-canvas text-fg">
          <NotFoundView
            errorLabel={common.notFoundCode}
            title={common.notFoundTitle}
            description={common.notFoundDescription}
            homeLabel={common.backHome}
            contactLabel={common.contactUs}
            homeHref={getPathname({ locale: defaultLocale, href: "/" })}
            contactHref={getPathname({ locale: defaultLocale, href: "/contact" })}
          />
        </main>
      </body>
    </html>
  );
}
