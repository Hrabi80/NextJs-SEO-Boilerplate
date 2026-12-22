import { Group } from "@/components/ui/layout";
import { Suspense } from "react";
import Link from "next/link";
import { CSButton, CSLogo } from "@/components/ui";
import { DesktopNavigationMenu } from "@/components/site/navbar/desktop-navigation-menu";
import { NavLink } from "@/components/site/navbar/nav-link";
import { LanguageSwitcher } from "@/components/site/navbar/language-switcher";
import { MobileNavigation } from "@/components/site/navbar/mobile-navigation";
import { getTranslations } from "next-intl/server";
import { motionDelayMs } from "@/lib/design-tokens";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/locales";

type NavbarProps = { locale: Locale };
const navLinkClass = "rounded-full px-3 py-2 text-label-lg transition-colors hover:bg-surface";

export async function Navbar({ locale }: NavbarProps) {
  /* Build localized public destinations for the current language. */
  const t = await getTranslations("Common");
  const home = getPathname({ locale, href: "/" });
  const servicesHref = getPathname({ locale, href: "/services" });
  const processHref = getPathname({ locale, href: "/process" });
  const aboutHref = getPathname({ locale, href: "/about" });
  const cmsHref = getPathname({ locale, href: "/cms-solutions" });
  const contactHref = getPathname({ locale, href: "/contact" });
  const resources = [
    { title: t("work"), detail: t("workDetail"), href: getPathname({ locale, href: "/portfolio" }) },
    { title: t("articles"), detail: t("articlesDetail"), href: getPathname({ locale, href: "/articles" }) },
  ];
  const services = [
    { title: t("software"), detail: t("softwareDetail"), href: servicesHref },
    { title: t("web"), detail: t("webDetail"), href: servicesHref },
    { title: t("seo"), detail: t("seoDetail"), href: servicesHref },
    { title: t("cms"), detail: t("cmsDetail"), href: cmsHref },
    { title: t("saas"), detail: t("saasDetail"), href: servicesHref },
    { title: t("ai"), detail: t("aiDetail"), href: servicesHref },
  ];
  const projectButton = (
    <CSButton href={contactHref} size="md">
      {t("startProject")}
    </CSButton>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 px-5 backdrop-blur-md md:px-10 xl:px-20">
      <Group wrap="nowrap" justify="space-between" className="relative min-h-20">
        <Link
          href={home}
          prefetch={false}
          aria-label={t("home")}
          className="shrink-0 rounded-sm focus-visible:outline-offset-4"
        >
          <CSLogo layout="lockup" size={28} animated />
        </Link>

        <Group aria-label={t("navigation")} component="nav" wrap="nowrap" gap={4} className="hidden lg:flex">
          <DesktopNavigationMenu
            label={t("services")}
            intro={t("servicesIntro")}
            items={services}
            action={projectButton}
            openDelay={motionDelayMs.menu}
            closeDelay={motionDelayMs["menu-close"]}
          />
          <NavLink href={processHref} className={navLinkClass}>
            {t("process")}
          </NavLink>
          <DesktopNavigationMenu
            label={t("resources")}
            intro={t("resourcesIntro")}
            items={resources}
            openDelay={motionDelayMs.menu}
            closeDelay={motionDelayMs["menu-close"]}
          />
          <NavLink href={aboutHref} className={navLinkClass}>
            {t("about")}
          </NavLink>
        </Group>

        <Group wrap="nowrap" gap="sm" className="hidden shrink-0 lg:flex">
          <Suspense fallback={<span aria-hidden="true" className="h-10 w-20" />}>
            <LanguageSwitcher
              locale={locale}
              messages={{
                language: t("language"),
                languageEnglish: t("languageEnglish"),
                languageFrench: t("languageFrench"),
                languageArabic: t("languageArabic"),
              }}
            />
          </Suspense>
          {projectButton}
        </Group>

        <MobileNavigation
          label={t("navigation")}
          menuLabel={t("menu")}
          closeLabel={t("close")}
          entries={[
            { type: "menu", label: t("services"), items: services },
            { type: "link", label: t("process"), href: processHref },
            { type: "menu", label: t("resources"), items: resources },
            { type: "link", label: t("about"), href: aboutHref },
          ]}
          languageSwitcher={
            <Suspense fallback={null}>
              <LanguageSwitcher
                locale={locale}
                messages={{
                  language: t("language"),
                  languageEnglish: t("languageEnglish"),
                  languageFrench: t("languageFrench"),
                  languageArabic: t("languageArabic"),
                }}
                variant="list"
              />
            </Suspense>
          }
          projectButton={projectButton}
        />
      </Group>
    </header>
  );
}
