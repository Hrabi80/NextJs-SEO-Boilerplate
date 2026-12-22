import {
  CSBanner,
  CSSection,
  type CSBannerProps,
  type CSSectionProps,
} from "@/components/ui";
import { Container } from "@/components/ui/layout";

export type CSBannerSectionProps = Omit<CSBannerProps, "className"> & {
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Page section holding a single call-to-action banner, usually the last block before the footer. */
export function CSBannerSection({
  tone,
  spacing = "md",
  className,
  ...banner
}: CSBannerSectionProps) {
  return (
    <CSSection tone={tone} spacing={spacing} className={className}>
      <Container>
        <CSBanner {...banner} />
      </Container>
    </CSSection>
  );
}
