/** Central cookie and consent settings. Keep provider names empty until integrations exist. */
export const cookieConfig = {
  locale: {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: true,
  },
  consent: {
    name: "cs_cookie_consent",
    version: 1,
    maxAgeSeconds: 60 * 60 * 24 * 180,
    categories: ["necessary", "functional", "analytics", "marketing"] as const,
    activeCategories: ["necessary", "functional"] as const,
    activeProviders: [] as string[],
    interfaceEnabled: true,
  },
  analytics: {
    enabled: false,
  },
} as const;

export const isConsentInterfaceEnabled =
  cookieConfig.consent.interfaceEnabled || cookieConfig.consent.activeProviders.length > 0;

export const cookieBannerChangeEvent = "co-scaling:cookie-banner-change";
