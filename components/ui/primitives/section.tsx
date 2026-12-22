import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSSectionProps = ComponentPropsWithoutRef<"section"> & {
  tone?: "canvas" | "surface" | "inverse"; // dark, light gray, or white
  spacing?: "sm" | "md" | "lg";
};
export function CSSection({
  tone = "canvas",
  spacing = "md",
  className,
  ...props
}: CSSectionProps) {
  const pads = { sm: "py-16", md: "py-24", lg: "py-30" };
  return (
    <section
      {...props}
      data-theme={tone === "inverse" ? "dark" : undefined}
      className={cn(
        {
          canvas: "bg-canvas text-fg",
          surface: "bg-surface text-fg",
          // `data-theme="dark"` flips the semantic tokens, so canvas/fg render as the dark pair.
          inverse: "bg-canvas text-fg",
        }[tone],
        pads[spacing],
        className,
      )}
    />
  );
}
