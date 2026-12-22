import { isIPv4, isIPv6 } from "node:net";

/**
 * The address a rate limit should count, from a trusted proxy header value, or `null` when it is
 * not a valid IP address. A comma-separated list keeps its last entry, the one the closest proxy
 * added. IPv6 addresses count per /64 network, because one device usually controls a whole /64.
 * IPv4-mapped IPv6 addresses (`::ffff:203.0.113.7`) count as their IPv4 address.
 */
export function rateLimitAddress(headerValue: string | null | undefined): string | null {
  const ip = headerValue?.split(",").at(-1)?.trim() ?? "";
  if (isIPv4(ip)) return ip;
  if (!isIPv6(ip)) return null;

  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped && isIPv4(mapped[1])) return mapped[1];

  /* Expand "::" and keep the first four groups. */
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = tail ? tail.split(":") : [];
  const groups = ip.includes("::")
    ? [...headGroups, ...Array<string>(8 - headGroups.length - tailGroups.length).fill("0"), ...tailGroups]
    : headGroups;
  return `${groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ""))
    .join(":")}::/64`;
}
