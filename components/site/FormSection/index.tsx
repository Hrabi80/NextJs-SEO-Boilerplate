import type { ReactNode } from "react";
import { CSHeading, CSSection, CSText, type CSSectionProps } from "@/components/ui";
import { Container, Stack } from "@/components/ui/layout";

type CSFormSectionProps = {
  /** Unique id linking the section landmark to the form heading. */
  titleId: string;
  title: string;
  intro?: string;
  /** The form, rendered in the card. */
  children: ReactNode;
  /** Supporting content beside the card on wide screens and below it on small screens. */
  aside?: ReactNode;
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Section pairing a form card with supporting information, such as contact details. */
export function CSFormSection({
  titleId,
  title,
  intro,
  children,
  aside,
  tone,
  spacing = "sm",
  className,
}: CSFormSectionProps) {
  return (
    <CSSection tone={tone} spacing={spacing} aria-labelledby={titleId} className={className}>
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="rounded-card border border-line bg-elevated p-6 sm:p-10">
            <CSHeading id={titleId} as="h2" size="h3">
              {title}
            </CSHeading>
            {intro && (
              <CSText tone="muted" className="mt-2">
                {intro}
              </CSText>
            )}
            <div className="mt-8">{children}</div>
          </div>
          {aside && <Stack gap="var(--cs-space-8)">{aside}</Stack>}
        </div>
      </Container>
    </CSSection>
  );
}
