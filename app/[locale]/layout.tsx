import { Stack } from "@/components/ui/layout";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { getMessages, getTranslations } from "next-intl/server";
import { isLocale, localeDirections, locales } from "@/lib/locales";
import { arabic, inter } from "@/lib/fonts";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { CookieConsent } from "@/components/site/cookies/cookiesConsent";
import { isConsentInterfaceEnabled } from "@/lib/consent/config";
import { defaultSocialImage, openGraphLocales } from "@/lib/seo/metadata";
import { siteConfig } from "@/config/site";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: routeLocale } = await params;
  if (!isLocale(routeLocale)) notFound();
  const localized = await getTranslations({ locale: routeLocale, namespace: "Landing" });

  return {
    metadataBase: new URL(siteConfig.url),
    applicationName: siteConfig.name,
    title: localized("metaTitle"),
    description: localized("metaDescription"),
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: localized("metaTitle"),
      description: localized("metaDescription"),
      locale: openGraphLocales[routeLocale],
      images: [defaultSocialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: localized("metaTitle"),
      description: localized("metaDescription"),
      images: [defaultSocialImage],
    },
  };
}

/* Prerender the known locale variants. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  /* Validate the URL locale before loading translations and setting document direction. */
  const { locale: routeLocale } = await params;
  if (!isLocale(routeLocale)) notFound();
  const locale = routeLocale;
  const [commonText, cookieText, messages] = await Promise.all([
    getTranslations({ locale, namespace: "Common" }),
    getTranslations({ locale, namespace: "CookieConsent" }),
    getMessages({ locale }),
  ]);

  return (
    <html
      lang={locale}
      dir={localeDirections[locale]}
      className={`${inter.variable} ${arabic.variable}`}
    >
      <Stack component="body" gap={0} className="min-h-screen bg-canvas text-fg">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-canvas focus:px-4 focus:py-3 focus:text-link"
        >
          {commonText("skipToContent")}
        </a>
        {/* Only the error boundary reads client-side messages. */}
        <NextIntlClientProvider locale={locale} messages={{ Errors: messages.Errors }}>
          {/* Pass the locale directly to navigation components. */}
          <Navbar locale={locale} />
          <main id="main-content">{children}</main>
          <Footer locale={locale} />
          {isConsentInterfaceEnabled || process.env.NODE_ENV === "development" ? (
            <CookieConsent
              labels={{
                title: cookieText("title"),
                intro: cookieText("intro"),
                necessary: cookieText("necessary"),
                necessaryDescription: cookieText("necessaryDescription"),
                functional: cookieText("functional"),
                functionalDescription: cookieText("functionalDescription"),
                analytics: cookieText("analytics"),
                analyticsDescription: cookieText("analyticsDescription"),
                marketing: cookieText("marketing"),
                marketingDescription: cookieText("marketingDescription"),
                acceptAll: cookieText("acceptAll"),
                rejectAll: cookieText("rejectAll"),
                customize: cookieText("customize"),
                save: cookieText("save"),
                close: cookieText("close"),
                settings: cookieText("settings"),
                withdraw: cookieText("withdraw"),
                preview: cookieText("preview"),
              }}
            />
          ) : null}
        </NextIntlClientProvider>
      </Stack>
    </html>
  );
}
