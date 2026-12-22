import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSEyebrowProps = ComponentPropsWithoutRef<"p">;

/** Uppercase, letter-spaced orange label shown above a section or page title. */
export function CSEyebrow({ className, ...props }: CSEyebrowProps) {
  return (
    <p
      {...props}
      className={cn(
        // `!` is needed because the unlayered `.text-label-lg` sets its own letter-spacing.
        // Spacing is LTR-only: letter-spacing breaks Arabic letter joining.
        "text-label-lg text-accent-fg uppercase ltr:tracking-widest!",
        className,
      )}
    />
  );
}
