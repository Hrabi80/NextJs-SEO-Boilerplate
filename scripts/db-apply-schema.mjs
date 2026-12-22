#!/usr/bin/env node
/**
 * Apply the versioned schema files in lib/db/schema/ in name order
 * (001_, 002_, …). Every statement must be idempotent (`IF NOT EXISTS`), so re-running is safe.
 *
 * Uses the direct (unpooled) connection, as Neon recommends for schema changes:
 *   pnpm db:schema            # DATABASE_URL_UNPOOLED, else DATABASE_URL, from .env.local
 */
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const schemaDir = resolve(dirname(fileURLToPath(import.meta.url)), "../lib/db/schema");
const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL_UNPOOLED (preferred) or DATABASE_URL is not set. See .env.example, or run `neon env pull`.");
  process.exit(1);
}

/* Same TLS pinning as lib/db/index.ts: keep full certificate verification. */
function withVerifiedTls(value) {
  const url = new URL(value);
  const mode = url.searchParams.get("sslmode");
  if (mode && ["prefer", "require", "verify-ca"].includes(mode) && !url.searchParams.has("uselibpqcompat")) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}

const client = new pg.Client({ connectionString: withVerifiedTls(connectionString), connectionTimeoutMillis: 10_000 });
await client.connect();
try {
  const files = (await readdir(schemaDir)).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    /* A query without parameters may hold several statements; they run in one implicit transaction. */
    await client.query(await readFile(join(schemaDir, file), "utf8"));
    console.log(`✓ ${file}`);
  }
  console.log(`Schema applied to ${new URL(connectionString).hostname}.`);
} finally {
  await client.end();
}
