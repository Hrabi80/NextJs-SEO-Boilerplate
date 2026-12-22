import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSCardProps = ComponentPropsWithoutRef<"div"> & {
  tone?: "canvas" | "surface" | "inverse";
  padding?: "sm" | "md" | "lg";
  bordered?: boolean;
};
export function CSCard({
  tone = "canvas",
  padding = "md",
  bordered = false,
  className,
  ...props
}: CSCardProps) {
  const tones = {
    canvas: "bg-canvas text-fg",
    surface: "bg-surface text-fg",
    inverse: "bg-inverse text-fg-inverse",
  };
  const pads = { sm: "p-4", md: "p-6", lg: "p-8" };
  return (
    <div
      {...props}
      className={cn(
        "rounded-card",
        tones[tone],
        pads[padding],
        bordered && "border border-line",
        className,
      )}
    />
  );
}
