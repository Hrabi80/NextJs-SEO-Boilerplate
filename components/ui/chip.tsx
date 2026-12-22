"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CSChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};

export function CSChip({
  selected = false,
  onPressedChange,
  className,
  children,
  onClick,
  ...props
}: CSChipProps) {
  return (
    <button
      {...props}
      type="button"
      aria-pressed={selected}
      onClick={(event) => {
        onClick?.(event);
        onPressedChange?.(!selected);
      }}
      className={cn(
        "rounded-full border px-4 py-2 text-label transition-colors ease-cs-out",
        selected
          ? "border-brand bg-brand-subtle text-fg"
          : "border-line-strong bg-canvas text-fg hover:bg-surface",
        className,
      )}
    >
      {children}
    </button>
  );
}
