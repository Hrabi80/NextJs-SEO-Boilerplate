import type { Thing } from "schema-dts";
import { seoTopics, type TopicDefinition, type TopicId } from "@/data/seo-topics";
import type { Locale } from "@/lib/locales";
import { entityReference, siteEntityId } from "../entities";

function getTopic(id: TopicId): TopicDefinition {
  return seoTopics[id];
}

export function topicReference(id: TopicId) {
  const { type } = getTopic(id);
  const prefix =
    type === "SoftwareSourceCode" || type === "ComputerLanguage" ? "technology" : "topic";
  return entityReference(siteEntityId(`${prefix}-${id}`));
}

export function createTopicSchemas(locale: Locale, ids: readonly TopicId[]): Thing[] {
  return [...new Set(ids)].map((id) => {
    const topic = getTopic(id);
    const identity = {
      ...topicReference(id),
      name: typeof topic.name === "string" ? topic.name : topic.name[locale],
      url: topic.url,
      sameAs: topic.sameAs,
    };
    return topic.type === "SoftwareSourceCode"
      ? {
          ...identity,
          "@type": topic.type,
          codeRepository: topic.codeRepository,
        }
      : { ...identity, "@type": topic.type };
  });
}
