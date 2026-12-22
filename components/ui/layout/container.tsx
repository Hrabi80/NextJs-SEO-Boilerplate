import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import type { ContainerSize } from "@/lib/design-tokens";

export type { ContainerSize } from "@/lib/design-tokens";
export type ContainerProps = ComponentPropsWithoutRef<"div"> & {
  size?: ContainerSize;
};

export function Container({ size = "lg", className, ...props }: ContainerProps) {
  return <div {...props} className={cn("cs-container", `cs-container-${size}`, className)} />;
}
