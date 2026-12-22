import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CSBadgeProps = ComponentPropsWithoutRef<"span"> & { icon?: ReactNode };
export function CSBadge({ icon, className, children, ...props }: CSBadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-brand-subtle px-3 py-1 text-label text-fg",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
