import { Container, Flex, Group, Stack } from "@/components/ui/layout";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  CSButton,
  CSHeading,
  CSEyebrow,
  CSSection,
  CSText,
  type CSSectionProps,
} from "@/components/ui/primitives";
import { CSCheck } from "@/components/ui/icons";

export type CSHeroAction = {
  label: string;
  href: string;
  /** Optional icon after the label, such as `<CSArrow />`. */
  icon?: ReactNode;
};
export type CSHeroMedia = { src: string; alt: string; width: number; height: number };
export type CSCenteredHeroProps = {
  /** Each entry renders on its own line on wide screens. */
  titleLines: string[];
  media: CSHeroMedia;
  kicker?: string;
  intro?: string;
  primaryAction?: CSHeroAction;
  secondaryAction?: CSHeroAction;
  /** Short reassurance line under the actions. */
  note?: string;
  /** Key benefits shown as a row of checked items under the actions (e.g. three short phrases). */
  highlights?: string[];
  tone?: CSSectionProps["tone"];
  spacing?: CSSectionProps["spacing"];
  className?: string;
};

/** Centered page-level hero section: kicker, the page's single h1, intro, actions, highlights, note, and a wide illustration. */
export function CSCenteredHero({
  titleLines,
  media,
  kicker,
  intro,
  primaryAction,
  secondaryAction,
  note,
  highlights = [],
  tone,
  spacing = "md",
  className,
}: CSCenteredHeroProps) {
  return (
    <CSSection tone={tone} spacing={spacing} className={className}>
      <Container>
        <Stack component="header" gap={0} align="center" className="text-center">
          {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
          <CSHeading as="h1" size="hero" className="type-hero mt-5 text-balance">
            {titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </CSHeading>
          {intro && (
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-2xl text-balance">
              {intro}
            </CSText>
          )}
          {(primaryAction || secondaryAction) && (
            <Group align="stretch" justify="center" gap="sm" className="mt-10">
              {primaryAction && (
                <CSButton href={primaryAction.href} iconRight={primaryAction.icon}>
                  {primaryAction.label}
                </CSButton>
              )}
              {secondaryAction && (
                <CSButton
                  href={secondaryAction.href}
                  variant="secondary"
                  iconRight={secondaryAction.icon}
                >
                  {secondaryAction.label}
                </CSButton>
              )}
            </Group>
          )}
          {highlights.length > 0 && (
            <Flex
              component="ul"
              wrap="wrap"
              justify="center"
              rowGap="xs"
              columnGap="lg"
              className="mt-6 text-body-sm text-fg-muted"
            >
              {highlights.map((highlight) => (
                <Group key={highlight} component="li" wrap="nowrap" gap="xs">
                  <CSCheck size={14} className="text-link" />
                  {highlight}
                </Group>
              ))}
            </Flex>
          )}
          {note && (
            <CSText size="body-sm" tone="muted" className="mt-4">
              {note}
            </CSText>
          )}
          <Image
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            unoptimized
            loading="eager"
            fetchPriority="high"
            style={{ aspectRatio: `${media.width} / ${media.height}` }}
            className="mt-12 h-auto w-full max-w-5xl"
          />
        </Stack>
      </Container>
    </CSSection>
  );
}
