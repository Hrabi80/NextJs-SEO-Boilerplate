import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
/* Apply centralized locale rewrites and redirects to incoming URLs. */
const handleI18n = createMiddleware(routing);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  /* The design system is outside the localized route tree. */
  if (pathname === "/design-system" || pathname.startsWith("/design-system/"))
    return NextResponse.next();
  return handleI18n(request);
}

export const config = {
  matcher: ["/", "/((?!_next|favicon.ico|.*\\..*).*)"],
};
