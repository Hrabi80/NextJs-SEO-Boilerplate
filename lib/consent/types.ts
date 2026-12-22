export type ConsentCategory = "necessary" | "functional" | "analytics" | "marketing";

export type ConsentPreferences = Record<ConsentCategory, boolean>;

export type StoredConsent = {
  version: number;
  updatedAt: string;
  preferences: ConsentPreferences;
};
