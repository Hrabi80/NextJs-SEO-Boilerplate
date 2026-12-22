/**
 * A one-line, log-safe description of an error: its name, code (e.g. a PostgreSQL SQLSTATE) and
 * message. Deliberately leaves out everything else, such as `pg`'s `detail`, which repeats the
 * failing row (visitor data), and request objects that may carry headers or keys.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return "Unknown error";
  const code = (error as { code?: unknown }).code;
  return `${error.name}${typeof code === "string" ? ` ${code}` : ""}: ${error.message.slice(0, 300)}`;
}
