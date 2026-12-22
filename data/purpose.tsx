/** Translation key suffixes for the "Engineering with purpose" items, in display order. */
const PURPOSE_ITEM_IDS = [1, 2, 3, 4, 5, 6] as const;
type PurposeItemId = (typeof PURPOSE_ITEM_IDS)[number];
type PurposeTranslationKey = `purpose${PurposeItemId}${"Title" | "Text"}`;

export function getPurposeItems(landing: (key: PurposeTranslationKey) => string) {
  return PURPOSE_ITEM_IDS.map((id) => ({
    title: landing(`purpose${id}Title`),
    text: landing(`purpose${id}Text`),
  }));
}
