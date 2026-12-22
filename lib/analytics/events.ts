import type { Locale } from "@/lib/locales";

export type AnalyticsEventMap = {
  service_view: { service: string; locale: Locale };
  project_view: { project: string };
  article_view: { article: string; locale: Locale };
  cta_click: { location: string; action: string };
  contact_form_start: { form: string };
  generate_lead: { form: string };
  language_change: { locale: Locale };
  email_click: { location: string };
  whatsapp_click: { location: string };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;
