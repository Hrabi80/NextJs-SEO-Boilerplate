import type { ArticleCategory } from "@/types/article";

/**
 * Every article category, in the order the listing filters show them. Labels live in
 * the Articles translations (`categories.<key>`). Adding a category means adding it to
 * `ArticleCategory`, here, and to each translation file.
 */
export const articleCategories = ["web-development", "seo", "cms", "ai"] as const satisfies readonly ArticleCategory[];

/* Compile-time check that the list above covers every `ArticleCategory`. */
type MissingCategory = Exclude<ArticleCategory, (typeof articleCategories)[number]>;
const everyCategoryListed: [MissingCategory] extends [never] ? true : MissingCategory = true;
void everyCategoryListed;
