import { CSLink } from "@/components/ui";
import { Flex } from "@/components/ui/layout";

export type CSRelatedLinksProps = {
  /** Lead-in text before the links, e.g. "Related expertise". */
  label: string;
  links: { label: string; href: string }[];
  className?: string;
};

/** Compact inline row of links to related pages. */
export function CSRelatedLinks({ label, links, className }: CSRelatedLinksProps) {
  return (
    <Flex
      component="nav"
      aria-label={label}
      wrap="wrap"
      align="center"
      columnGap="md"
      rowGap="xs"
      className={className}
    >
      <span className="text-body-sm text-fg-muted">{label}</span>
      <Flex component="ul" wrap="wrap" columnGap="md" rowGap="xs">
        {links.map((link) => (
          <li key={link.label}>
            <CSLink href={link.href} className="text-label-lg">
              {link.label}
            </CSLink>
          </li>
        ))}
      </Flex>
    </Flex>
  );
}
