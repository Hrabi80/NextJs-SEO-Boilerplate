"use client";

import { usePathname } from "next/navigation";
import { useCallback } from "react";
import { defaultLocale } from "@/lib/locales";

const defaultLocalePrefix = new RegExp(`^/${defaultLocale}(?=/|$)`);

/*
 * Compare decoded paths so Arabic segments match whether or not they are percent-encoded.
 * The default locale is unprefixed in public URLs, but prerendering sees the internal
 * rewritten path (`/en/articles`); strip it so server and client agree.
 */
function normalize(path: string) {
  let decoded = path;
  try {
    decoded = decodeURI(path);
  } catch {}
  decoded = decoded.replace(defaultLocalePrefix, "") || "/";
  return decoded.length > 1 ? decoded.replace(/\/+$/, "") : decoded;
}

/**
 * Returns a matcher for navigation hrefs built with `getPathname()`. A section link is
 * active on its own page and on pages below it (`/portfolio/project-name` keeps Work active);
 * home links are only active on the home page itself.
 */
export function useActivePath() {
  const pathname = normalize(usePathname() ?? "/");
  return useCallback(
    (href: string, { exact = false }: { exact?: boolean } = {}) => {
      const target = normalize(href);
      return pathname === target || (!exact && pathname.startsWith(`${target}/`));
    },
    [pathname],
  );
}
