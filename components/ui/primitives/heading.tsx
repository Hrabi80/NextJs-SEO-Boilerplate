import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { type TextSize, textSizeClasses } from "@/lib/design-tokens";

export type CSHeadingProps = Omit<ComponentPropsWithoutRef<"h1">, "size"> & {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  size?: Extract<TextSize, "hero" | "display-lg" | "display-md" | "h1" | "h2" | "h3" | "h4">;
  tone?: "fg" | "inverse";
};
export function CSHeading({
  as: Tag = "h2",
  size = "h2",
  tone = "fg",
  className,
  ...props
}: CSHeadingProps) {
  return (
    <Tag
      {...props}
      className={cn(
        textSizeClasses[size],
        tone === "inverse" ? "text-fg-inverse" : "text-fg",
        className,
      )}
    />
  );
}
