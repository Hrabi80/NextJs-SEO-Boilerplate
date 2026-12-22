/**
 * Static-compatible security headers, applied to every response from next.config.ts.
 *
 * The CSP is deliberately hash/nonce-free: nonces force every page into dynamic
 * rendering and are incompatible with Partial Prerendering (`cacheComponents`).
 * Next.js streams the RSC payload as inline <script> tags, so `script-src` must keep
 * 'unsafe-inline'. The policy still blocks every third-party script, style, font,
 * image, frame, plugin and form target, and forbids <base> injection and framing.
 *
 * When adding a third-party service, allow only its exact origin in the matching
 * directive and document the reason in docs/security.md.
 */

const isDevelopment = process.env.NODE_ENV === "development";

type Directives = Record<string, readonly string[]>;

export const contentSecurityPolicyDirectives: Directives = {
  "default-src": ["'self'"],
  /* 'unsafe-eval' only in development: React uses eval to rebuild server error stacks. */
  "script-src": ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "media-src": ["'self'"],
  "object-src": ["'none'"],
  "frame-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

export function serializeContentSecurityPolicy(directives: Directives): string {
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

/* Deny powerful browser features the site does not use. Re-enable one only for a real need. */
export const permissionsPolicy = [
  "accelerometer=()",
  "autoplay=()",
  "browsing-topics=()",
  "camera=()",
  "display-capture=()",
  "geolocation=()",
  "gyroscope=()",
  "magnetometer=()",
  "microphone=()",
  "payment=()",
  "usb=()",
].join(", ");

export const securityHeaders = [
  { key: "Content-Security-Policy", value: serializeContentSecurityPolicy(contentSecurityPolicyDirectives) },
  /* Legacy clickjacking protection for browsers without CSP frame-ancestors. */
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: permissionsPolicy },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  /*
   * Browsers ignore HSTS over plain HTTP, so local `next start` is unaffected.
   * Add `includeSubDomains` (and later `preload`) only once every subdomain serves HTTPS.
   */
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
] as const;
