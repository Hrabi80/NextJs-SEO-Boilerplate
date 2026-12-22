import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSKickerProps = ComponentPropsWithoutRef<"p">;
export function CSKicker({ className, ...props }: CSKickerProps) {
  return <p {...props} className={cn("text-label-lg text-accent-fg", className)} />;
}
