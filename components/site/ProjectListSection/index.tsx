import type { ComponentProps } from "react";
import { CSSection, type CSSectionProps } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { ProjectList } from "@/components/site/listings/projectList";

export type CSProjectListSectionProps = Omit<ComponentProps<typeof ProjectList>, "className"> & {
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Page section showing the full grid of project cards without its own header. */
export function CSProjectListSection({
  tone,
  spacing = "sm",
  className,
  ...list
}: CSProjectListSectionProps) {
  return (
    <CSSection tone={tone} spacing={spacing} className={className}>
      <Container>
        <ProjectList {...list} />
      </Container>
    </CSSection>
  );
}
