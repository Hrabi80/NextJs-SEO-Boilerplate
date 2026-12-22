import type { Locale } from "@/lib/locales";

export type TopicDefinition = {
  name: string | Record<Locale, string>;
  url?: string;
  sameAs?: readonly string[];
} & (
  | { type: "SoftwareSourceCode"; codeRepository: string }
  | { type: "ComputerLanguage" | "DefinedTerm" | "Thing" }
);

/** Only concepts discussed on the sample pages. Add verified identity URLs when known. */
export const seoTopics = {
  cms: {
    type: "DefinedTerm",
    name: {
      en: "Content management system",
      fr: "Système de gestion de contenu",
      ar: "نظام إدارة المحتوى",
    },
  },
  "payload-cms": { type: "Thing", name: "Payload CMS" },
  nextjs: { type: "Thing", name: "Next.js" },
} as const satisfies Record<string, TopicDefinition>;

export type TopicId = keyof typeof seoTopics;
export const organizationExpertise: readonly TopicId[] = [];
