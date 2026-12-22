import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSButton, CSEyebrow, CSHeading, CSLogo, CSText } from "./primitives";
import { Group } from "./layout";

export type CSBannerAction = {
  label: string;
  href: string;
  /** Optional icon after the label, such as `<CSArrow />`. */
  icon?: ReactNode;
};
export type CSBannerProps = {
  title: string;
  text?: string;
  /** Small uppercase label above the title. */
  kicker?: string;
  primaryAction?: CSBannerAction;
  secondaryAction?: CSBannerAction;
  /** Short reassurance line under the actions. */
  note?: string;
  /**
   * `split` (default): copy on one side, actions on the other.
   * `center`: everything stacked and centered, for a closing call to action.
   */
  align?: "split" | "center";
  /** Heading level for document structure; visual size stays the same. */
  headingAs?: "h2" | "h3";
  showLogo?: boolean;
  className?: string;
};

/** Dark call-to-action banner. Pass the copy and links; layout and styling stay consistent everywhere. */
export function CSBanner({
  title,
  text,
  kicker,
  primaryAction,
  secondaryAction,
  note,
  align = "split",
  headingAs = "h2",
  showLogo = true,
  className,
}: CSBannerProps) {
  const centered = align === "center";
  const actions = (primaryAction || secondaryAction) && (
    <Group
      align="stretch"
      gap="sm"
      justify={centered ? "center" : undefined}
      className={centered ? "mt-8" : undefined}
    >
      {primaryAction && (
        <CSButton href={primaryAction.href} iconRight={primaryAction.icon}>
          {primaryAction.label}
        </CSButton>
      )}
      {secondaryAction && (
        <CSButton href={secondaryAction.href} variant="secondary" iconRight={secondaryAction.icon}>
          {secondaryAction.label}
        </CSButton>
      )}
    </Group>
  );

  return (
    <aside
      className={cn(
        "rounded-card bg-inverse p-8 text-fg-inverse md:p-12",
        centered
          ? "flex flex-col items-center text-center md:py-16"
          : "grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center",
        className,
      )}
    >
      <div className={cn(centered && "flex max-w-2xl flex-col items-center")}>
        {showLogo && <CSLogo version="dark" size={36} title="" className="mb-6" />}
        {kicker && (
          // Dark-theme tokens give the orange label enough contrast on the inverse background.
          <div data-theme="dark">
            <CSEyebrow className="mb-4">{kicker}</CSEyebrow>
          </div>
        )}
        <CSHeading
          as={headingAs}
          size="h2"
          tone="inverse"
          className={cn(centered && "text-balance")}
        >
          {title}
        </CSHeading>
        {text && (
          <CSText tone="subtle" className="mt-4 max-w-xl">
            {text}
          </CSText>
        )}
      </div>
      {actions}
      {note && (
        <CSText size="body-sm" tone="subtle" className={cn(centered ? "mt-6" : "md:col-span-2")}>
          {note}
        </CSText>
      )}
    </aside>
  );
}
