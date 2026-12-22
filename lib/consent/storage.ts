import { cookieConfig } from "./config";
import type { ConsentCategory, ConsentPreferences, StoredConsent } from "./types";

const categories = cookieConfig.consent.categories as readonly ConsentCategory[];

export function readConsentPreferences(): StoredConsent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieConfig.consent.name}=`))
    ?.slice(cookieConfig.consent.name.length + 1);
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    if (!isStoredConsent(value) || value.version !== cookieConfig.consent.version) return null;
    return value;
  } catch {
    return null;
  }
}

export function saveConsentPreferences(preferences: ConsentPreferences): StoredConsent {
  const activeCategories = new Set<ConsentCategory>(cookieConfig.consent.activeCategories);
  const value: StoredConsent = {
    version: cookieConfig.consent.version,
    updatedAt: new Date().toISOString(),
    preferences: {
      necessary: true,
      functional: activeCategories.has("functional") && preferences.functional,
      analytics: activeCategories.has("analytics") && preferences.analytics,
      marketing: activeCategories.has("marketing") && preferences.marketing,
    },
  };
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  document.cookie = `${cookieConfig.consent.name}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${cookieConfig.consent.maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
  return value;
}

export function acceptOptionalCookies(): StoredConsent {
  const preferences: ConsentPreferences = {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  };
  for (const category of cookieConfig.consent.activeCategories) {
    preferences[category] = true;
  }
  return saveConsentPreferences(preferences);
}

export function rejectOptionalCookies(): StoredConsent {
  return saveConsentPreferences({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });
}

export function withdrawConsent(): StoredConsent {
  return rejectOptionalCookies();
}

export function updateConsentPreferences(updates: Partial<ConsentPreferences>): StoredConsent {
  const current = readConsentPreferences()?.preferences;
  return saveConsentPreferences({
    necessary: true,
    functional: updates.functional ?? current?.functional ?? false,
    analytics: updates.analytics ?? current?.analytics ?? false,
    marketing: updates.marketing ?? current?.marketing ?? false,
  });
}

export function isStoredConsent(value: unknown): value is StoredConsent {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const preferences = record.preferences;
  if (
    !Number.isInteger(record.version) ||
    typeof record.updatedAt !== "string" ||
    Number.isNaN(Date.parse(record.updatedAt)) ||
    !preferences ||
    typeof preferences !== "object"
  )
    return false;
  const candidate = preferences as Record<string, unknown>;
  return categories.every((category) => typeof candidate[category] === "boolean");
}
