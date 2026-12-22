import type { Graph, Thing } from "schema-dts";

function comparableDefinition(node: Thing) {
  return JSON.stringify(node, (_key, value: unknown) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
      : value,
  );
}

/** Keep the first equivalent definition and surface conflicts during rendering/build. */
export function createStructuredDataGraph(nodes: readonly Thing[]): Graph {
  const definitions = new Map<string, Thing>();
  const graph: Thing[] = [];

  for (const node of nodes) {
    const id = typeof node === "object" && "@id" in node ? node["@id"] : undefined;
    if (id) {
      const previous = definitions.get(id);
      if (previous) {
        if (comparableDefinition(previous) !== comparableDefinition(node)) {
          throw new Error(`Conflicting structured data definitions for ${id}`);
        }
        continue;
      }
      definitions.set(id, node);
    }
    graph.push(node);
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
