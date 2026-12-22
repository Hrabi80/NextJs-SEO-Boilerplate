import type { TopicId } from "@/data/seo-topics";
import type { ServiceId } from "@/data/services";

export type Engagement = "build" | "grow" | "operate";

export type ProjectDefinition = {
  key: string;
  slug: string;
  engagements: readonly Engagement[];
  illustration: string;
  year?: number;
  siteUrl: string;
  /** Opt in only when the visible case study supports these facts. */
  verifiedClient?: boolean;
  createdByPublisher?: boolean;
  deliveryType?: "WebSite" | "CreativeWork";
  topics?: readonly TopicId[];
  relatedServices?: readonly ServiceId[];
  screenshots: { overview: string; detail: string };
};

export type ProjectMessages = {
  sector: string;
  title: string;
  description: string;
  caseStudy: {
    headline: string;
    intro: string;
    role: string;
    stack: string;
    challenge: string;
    approach: string;
    outcome: string;
    highlights: Record<"first" | "second" | "third" | "fourth", { value: string; label: string }>;
    screenshots: Record<"overview" | "detail", string>;
  };
};

export type FeaturedProjectMessages = Pick<ProjectMessages, "sector" | "description"> & {
  tags: string[];
};
