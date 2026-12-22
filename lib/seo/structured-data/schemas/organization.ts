import type { Organization } from "schema-dts";
import { isEmailAddress } from "@/utils/email";
import { siteConfig } from "@/config/site";
import {
  contactPointId,
  entityReference,
  logoId,
  organizationId,
  serviceCatalogId,
} from "../entities";

type PublicChannels = Pick<typeof siteConfig, "contact" | "social" | "logo">;

/** Supply only verified public channels. The starter's sample mailbox is for UI previews. */
export function createOrganizationSchema(
  options: {
    description?: string;
    knowsAbout?: Extract<Organization, { "@type": "Organization" }>["knowsAbout"];
    hasCatalog?: boolean;
  } = {},
  channels: PublicChannels = siteConfig,
): Organization {
  const { name, url } = siteConfig;
  const { social, logo, contact } = channels;
  const profiles = [
    ...new Set(
      Object.values(social)
        .map((value) => value.trim())
        .filter((value) => URL.canParse(value) && /^https?:\/\//i.test(value)),
    ),
  ];
  const address = contact.email.trim();
  const email =
    isEmailAddress(address) && !/@example\.(com|org|net)$/i.test(address) ? address : undefined;
  const logoUrl =
    logo.light.trim() && URL.canParse(logo.light, url) ? new URL(logo.light, url) : undefined;
  const telephone = contact.phone.trim() || undefined;
  const languages = [
    ...new Set(contact.languages.map((language) => language.trim()).filter(Boolean)),
  ];
  return {
    "@type": "Organization",
    "@id": organizationId,
    name,
    url,
    description: options.description,
    knowsAbout: options.knowsAbout,
    sameAs: profiles.length ? profiles : undefined,
    logo:
      logoUrl && ["https:", "http:"].includes(logoUrl.protocol)
        ? {
            "@type": "ImageObject",
            "@id": logoId,
            contentUrl: logoUrl.href,
            ...(logo.width && logo.width > 0 && logo.height && logo.height > 0
              ? {
                  width: { "@type": "QuantitativeValue", value: logo.width, unitText: "px" },
                  height: { "@type": "QuantitativeValue", value: logo.height, unitText: "px" },
                }
              : {}),
          }
        : undefined,
    contactPoint:
      email || telephone
        ? {
            "@type": "ContactPoint",
            "@id": contactPointId,
            email,
            telephone,
            availableLanguage: languages.length ? languages : undefined,
          }
        : undefined,
    hasOfferCatalog: options.hasCatalog ? entityReference(serviceCatalogId) : undefined,
  };
}
