/** Hidden anti-spam field. Real visitors leave it empty; filled submissions are dropped. */
export const HONEYPOT_FIELD = "website";
/**
 * True unless the honeypot arrived exactly as the form sends it: one empty text value. Filled
 * (even with spaces), repeated, a file, or missing (a script posting without the form) all count
 * as automated. The field opts out of autofill and password managers (`CSHoneypot`).
 */
export function isHoneypotTripped(formData: FormData): boolean {
  const entries = formData.getAll(HONEYPOT_FIELD);
  return entries.length !== 1 || entries[0] !== "";
}