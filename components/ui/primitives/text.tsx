import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/cn";
import { type TextSize, textSizeClasses } from "@/lib/design-tokens";

export type CSTextProps = ComponentPropsWithoutRef<"p"> & {
  as?: ElementType;
  size?: Extract<TextSize, "body-lg" | "body" | "body-sm" | "label-lg" | "label" | "label-sm">;
  tone?: "fg" | "muted" | "subtle" | "link" | "accent" | "on-brand";
};
export function CSText({
  as: Tag = "p",
  size = "body",
  tone = "fg",
  className,
  ...props
}: CSTextProps) {
  return (
    <Tag
      {...props}
      className={cn(
        textSizeClasses[size],
        {
          fg: "text-fg",
          muted: "text-fg-muted",
          subtle: "text-fg-subtle",
          link: "text-link",
          accent: "text-accent-fg",
          "on-brand": "text-on-brand",
        }[tone],
        className,
      )}
    />
  );
}
