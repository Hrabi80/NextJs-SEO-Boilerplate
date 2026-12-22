/* Deliberately permissive: one "@", no spaces, a dot in the domain. Deliverability is not checkable here. */
const EMAIL_ADDRESS = /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/;

/** Plausible single email address. */
export function isEmailAddress(value: string): boolean {
  return EMAIL_ADDRESS.test(value);
}

/** `contact@example.com` or `Display Name <contact@example.com>`. */
export function isEmailSender(value: string): boolean {
  const named = /^[^<>]*<([^<>]+)>$/.exec(value);
  return isEmailAddress(named ? named[1].trim() : value);
}
