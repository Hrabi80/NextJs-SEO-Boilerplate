import type { ItemList, ListItem } from "schema-dts";
import { entityReference, pageEntityId } from "@/lib/seo/structured-data/entities";

export type CollectionItem = { name: string; url: string };

/** Build an ordered list without duplicating each listed page's full entity. */
export function createItemListSchema(id: string, items: readonly CollectionItem[]): ItemList {
  const listItems: ListItem[] = items.map(({ name, url }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: entityReference(pageEntityId(url, "webpage")),
  }));
  return {
    "@type": "ItemList",
    "@id": id,
    itemListElement: listItems,
    numberOfItems: listItems.length,
  };
}
