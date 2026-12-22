import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSCalloutProps = ComponentPropsWithoutRef<"p">;

/** Short highlighted remark with an orange accent rule on the inline-start side. */
export function CSCallout({ className, ...props }: CSCalloutProps) {
  return (
    <p
      {...props}
      className={cn("max-w-3xl border-s-2 border-accent ps-4 text-body text-fg-muted", className)}
    />
  );
}
