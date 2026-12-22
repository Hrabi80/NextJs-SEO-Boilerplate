import type { ServiceId } from "./services";
import type { ServiceHref, ServiceIdentity } from "@/lib/seo/structured-data/schemas/service";

/** Add a route only after the corresponding service detail page is published. */
export const servicePages: Partial<Record<ServiceId, ServiceHref>> = {
  cms: "/cms-solutions",
};

export function serviceIdentity(id: ServiceId): ServiceIdentity {
  const href = servicePages[id];
  return href ? { href } : { key: id };
}
