import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./config/security-headers";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
    serverActions: {
      /*
       * Largest legitimate request: the contact form at its limits (5,000-character message,
       * sent with the previous form state) stays under 50 KB, even in 4-byte characters.
       * Larger bodies are rejected before any action code runs. The default is 1 MB.
       * Cross-origin protection needs no setting: Next.js rejects actions whose Origin differs
       * from the host. Add `allowedOrigins` only for a proxy that rewrites the host.
       */
      bodySizeLimit: "100kb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: process.cwd() },
  /* Do not advertise the framework in an X-Powered-By header. */
  poweredByHeader: false,
  /* Response headers do not affect static generation; pages stay prerendered. */
  async headers() {
    return [{ source: "/:path*", headers: [...securityHeaders] }];
  },
};

/* Register the locale request configuration with next-intl. */
export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
