import { Flex, Group } from "@/components/ui/layout";
import { getPathname } from "@/i18n/navigation";
import Link from "next/link";
import { CSLogo } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/locales";
import { CookieSettingsButton } from "@/components/site/cookies/cookiesConsent";
import { isConsentInterfaceEnabled } from "@/lib/consent/config";
import { siteConfig } from "@/config/site";

type FooterProps = { locale: Locale };

export async function Footer({ locale }: FooterProps) {
  const t = await getTranslations("Common");
  const cookieText = await getTranslations("CookieConsent");
  const home = getPathname({ locale, href: "/" });
  const columns = [
    {
      title: t("services"),
      links: [
        t("software"), t("web"), t("seo"), t("cms"), t("saas"), t("ai"),
      ].map((label) => ({
        label,
        // CMS has its own page; the other services share the services overview for now.
        href: getPathname({ locale, href: label === t("cms") ? "/cms-solutions" : "/services" }),
      })),
    },
    {
      title: t("company"),
      links: [
        { label: t("about"), href: getPathname({ locale, href: "/about" }) },
        { label: t("process"), href: getPathname({ locale, href: "/process" }) },
        { label: t("selectedWork"), href: getPathname({ locale, href: "/portfolio" }) },
        { label: t("articles"), href: getPathname({ locale, href: "/articles" }) },
        { label: t("careers"), href: getPathname({ locale, href: "/careers" }) },
      ]
    },
    {
      title: t("contact"),
      links: [
        { label: t("startProject"), href: getPathname({ locale, href: "/contact" }) },
        { label: t("bookCall"), href: getPathname({ locale, href: "/contact" }) },
        ...(siteConfig.social.linkedin ? [{ label: t("linkedin"), href: siteConfig.social.linkedin }] : []),
      ],
    },
  ];
  const CURRENT_YEAR = 2026;
  return (
    <footer className="mt-auto bg-inverse py-10 text-fg-inverse md:py-12">
      <Container>
        <div className="grid gap-10 pb-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)] md:gap-16 md:pb-12">
          <div className="max-w-md">
            <Link
              href={home}
              prefetch={false}
              aria-label={t("home")}
              className="inline-flex rounded-sm focus-visible:outline-offset-4"
            >
              <CSLogo layout="lockup" size={36} version="dark" animated />
            </Link>
            <p className="mt-4 max-w-sm text-body text-fg-inverse-muted">{t("description")}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column, columnIndex) => (
              <section
                key={column.title}
                aria-label={column.title}
                className={columnIndex === 2 ? "col-span-2 sm:col-span-1" : ""}
              >
                <h2 className="text-label-lg text-fg-inverse">{column.title}</h2>
                <ul className="mt-3 grid gap-2">
                  {column.links.map(({ label, href }) => {
                    return (
                      <li key={label}>
                        <Link
                          href={href}
                          className="text-body-sm text-fg-inverse-muted transition-colors hover:text-fg-inverse"
                        >
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <Flex
          direction={{ xs: "column", sm: "row" }}
          align={{ sm: "center" }}
          justify={{ sm: "space-between" }}
          gap="md"
          className="border-t border-line-strong pt-6 text-label-sm text-fg-inverse-muted"
        >
          <p>
            © {CURRENT_YEAR} {siteConfig.name}. {t("rights")}
          </p>
          <Group wrap="nowrap" align="stretch" gap="lg">
            <Link
              href={getPathname({ locale, href: "/privacy" })}
              className="transition-colors hover:text-fg-inverse"
            >
              {t("privacy")}
            </Link>
            <Link
              href={getPathname({ locale, href: "/terms" })}
              className="transition-colors hover:text-fg-inverse"
            >
              {t("terms")}
            </Link>
            {isConsentInterfaceEnabled ? (
              <CookieSettingsButton label={cookieText("settings")} />
            ) : null}
          </Group>
        </Flex>
      </Container>
    </footer>
  );
}
