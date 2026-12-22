import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/* Create navigation helpers from the same public pathname mappings as the proxy. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
