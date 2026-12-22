import { siteConfig } from "@/config/site";
import { isEmailAddress, isEmailSender } from "@/utils/email";

/*
 * Server environment variables, read only when a request needs them (never at import time),
 * so builds and static pages work without them. Errors name the variable, never its value.
 * `env` defaults to `process.env`; tests pass their own object. See .env.example.
 */

type Env = Readonly<Record<string, string | undefined>>;

export class ConfigError extends Error {
  constructor(variable: string, problem: string) {
    super(`${variable} ${problem}. See .env.example.`);
    this.name = "ConfigError";
  }
}

/* Empty assignments (`KEY=`) count as unset. */
const read = (env: Env, name: string) => env[name]?.trim() || undefined;

/** `DATABASE_URL`: required to store data. On Neon, use the pooled connection string. */
export function getDatabaseUrl(env: Env = process.env): string {
  const url = read(env, "DATABASE_URL");
  if (!url) throw new ConfigError("DATABASE_URL", "is not set");
  if (!/^postgres(ql)?:\/\//.test(url)) throw new ConfigError("DATABASE_URL", "must start with postgres:// or postgresql://");
  return url;
}

/** `RESEND_API_KEY` + `CONTACT_EMAIL_FROM`: both or neither. `null` means email is not configured. */
export function getEmailConfig(env: Env = process.env): { apiKey: string; from: string } | null {
  const apiKey = read(env, "RESEND_API_KEY");
  const from = read(env, "CONTACT_EMAIL_FROM");
  if (!apiKey && !from) return null;
  if (!apiKey?.startsWith("re_")) throw new ConfigError("RESEND_API_KEY", 'must be set to a Resend key starting with "re_"');
  if (!from || !isEmailSender(from)) throw new ConfigError("CONTACT_EMAIL_FROM", 'must be "address@domain" or "Name <address@domain>"');
  return { apiKey, from };
}

/** `CONTACT_EMAIL_TO`: optional comma-separated team addresses, defaulting to the site contact email. */
export function getContactRecipients(env: Env = process.env): string[] {
  const recipients = (read(env, "CONTACT_EMAIL_TO") ?? siteConfig.contact.email)
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (recipients.length === 0 || !recipients.every(isEmailAddress)) {
    throw new ConfigError("CONTACT_EMAIL_TO", "must be one or more comma-separated email addresses");
  }
  return recipients;
}

/* Development-only key, so local runs work without configuration. Never used in production. */
const DEVELOPMENT_RATE_LIMIT_SECRET = "co-scaling-development-rate-limit-secret";

/**
 * `RATE_LIMIT_SECRET`: key for hashing rate-limit identifiers (IP addresses, emails), so the
 * database never holds them in a reversible form. Required in production (at least 32 characters).
 */
export function getRateLimitSecret(env: Env = process.env): string {
  const secret = read(env, "RATE_LIMIT_SECRET");
  if (!secret) {
    if (env.NODE_ENV === "production") throw new ConfigError("RATE_LIMIT_SECRET", "is not set");
    return DEVELOPMENT_RATE_LIMIT_SECRET;
  }
  if (secret.length < 32) throw new ConfigError("RATE_LIMIT_SECRET", "must be at least 32 characters");
  return secret;
}

/**
 * Request header that carries the visitor's IP address, set by infrastructure the visitor cannot
 * bypass. `TRUSTED_IP_HEADER` (e.g. `x-real-ip` behind an nginx proxy that overwrites it) wins;
 * on Vercel it defaults to `x-real-ip`, which Vercel sets itself. `null`: no trusted source, so
 * per-visitor limits are skipped rather than keyed on a header anyone can forge.
 */
export function getTrustedIpHeader(env: Env = process.env): string | null {
  const header = read(env, "TRUSTED_IP_HEADER")?.toLowerCase();
  if (header) {
    if (!/^[a-z0-9-]+$/.test(header)) throw new ConfigError("TRUSTED_IP_HEADER", "must be a header name, e.g. x-real-ip");
    return header;
  }
  return env.VERCEL === "1" ? "x-real-ip" : null;
}
