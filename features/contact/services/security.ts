import "server-only";
import { headers } from "next/headers";
import { getTrustedIpHeader } from "@/config/env";
import { rateLimit, type RateLimitResult } from "@/lib/rate-limit";
import { rateLimitAddress } from "@/utils/ip";
import type { ContactRequest } from "../contact.types";

/*
 * Request security for the contact form. Input rules live in contact.validation.ts.
 * Limits are deliberately generous for people and tight for scripts. Tune them here.
 */
export const contactRateLimits = {
  /** One visitor (IP address, or IPv6 /64). Skipped when no trusted IP header is configured. */
  perVisitor: { limit: 5, windowSeconds: 10 * 60 },
  /** One sender email address, whatever the IP. */
  perEmail: { limit: 3, windowSeconds: 60 * 60 },
  /** The whole site: caps email volume and the provider quota during a distributed flood. */
  siteWide: { limit: 30, windowSeconds: 60 * 60 },
} as const;

/** The visitor's address from the trusted proxy header only; `null` without one. */
async function visitorAddress(): Promise<string | null> {
  const header = getTrustedIpHeader();
  return header ? rateLimitAddress((await headers()).get(header)) : null;
}

/** Count this submission against the contact limits. Throws if the counters cannot be reached. */
export async function checkContactRateLimit(request: ContactRequest): Promise<RateLimitResult> {
  const address = await visitorAddress();
  return rateLimit([
    ...(address ? [{ name: "contact-ip", subject: address, ...contactRateLimits.perVisitor }] : []),
    { name: "contact-email", subject: request.email, ...contactRateLimits.perEmail },
    { name: "contact-site", subject: "all", ...contactRateLimits.siteWide },
  ]);
}
