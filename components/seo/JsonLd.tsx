import type { Graph, JsonLdObject, WithContext } from "schema-dts";

type JsonLdProps = { data: Graph | WithContext<JsonLdObject> };

/** Render JSON-LD in the server response with script-safe JSON serialization. */
export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
