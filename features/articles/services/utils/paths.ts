/** Logical next-intl href for an article slug. */
export function articlePath(slug: string) {
  return { pathname: "/articles/[slug]" as const, params: { slug } };
}
