import { Stack } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { CSSection, CSText, type CSSectionProps } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { CSSectionIntro, type CSSectionHeaderProps } from "@/components/site/headers/sectionIntro";

export type CSSplitContentSectionProps = CSSectionHeaderProps & {
  /** Body copy, one entry per paragraph. */
  paragraphs: string[];
  /** Supporting content beside the copy on wide screens, such as a card. */
  aside: ReactNode;
  tone?: CSSectionProps["tone"];
  className?: string;
};

/** Section with a header, editorial paragraphs on one side and supporting content on the other. */
export function CSSplitContentSection({
  paragraphs,
  aside,
  tone,
  className,
  ...header
}: CSSplitContentSectionProps) {
  return (
    <CSSection spacing="lg" tone={tone} aria-labelledby={header.titleId} className={className}>
      <Container>
        <CSSectionIntro {...header} />
        <div className="mt-14 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <Stack gap="lg" className="max-w-2xl lg:col-span-7">
            {paragraphs.map((paragraph) => (
              <CSText key={paragraph} tone="muted">
                {paragraph}
              </CSText>
            ))}
          </Stack>
          <div className="lg:col-span-5">{aside}</div>
        </div>
      </Container>
    </CSSection>
  );
}
