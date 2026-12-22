import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { CSChevron } from "../../icons";

/** `error` marks a standalone control invalid; inside `CSField`, pass the message to the field instead. */
type FormBase = { error?: boolean; className?: string };
export type CSSelectProps = SelectHTMLAttributes<HTMLSelectElement> & FormBase;
export const CSSelect = forwardRef<HTMLSelectElement, CSSelectProps>(function CSSelect(
  { error, className, children, ...props },
  ref,
) {
  return (
    <span className="relative block">
      <select
        {...props}
        ref={ref}
        aria-invalid={props["aria-invalid"] ?? (error || undefined)}
        className={cn(
          "h-12 w-full appearance-none rounded-full border border-line-strong bg-canvas ps-4 pe-10 text-fg focus:border-brand focus:shadow-focus",
          "aria-invalid:border-danger aria-invalid:focus:border-danger disabled:cursor-not-allowed disabled:bg-surface disabled:text-fg-muted",
          className,
        )}
      >
        {children}
      </select>
      <CSChevron className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-fg-muted" />
    </span>
  );
});
