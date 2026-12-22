import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** `error` marks a standalone control invalid; inside `CSField`, pass the message to the field instead. */
type FormBase = { error?: boolean; className?: string };
export type CSInputProps = InputHTMLAttributes<HTMLInputElement> & FormBase;
export const CSInput = forwardRef<HTMLInputElement, CSInputProps>(function CSInput(
  { error, className, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      aria-invalid={props["aria-invalid"] ?? (error || undefined)}
      className={cn(
        "h-12 w-full rounded-full border border-line-strong bg-canvas px-4 text-fg placeholder:text-fg-muted focus:border-brand focus:shadow-focus",
        "aria-invalid:border-danger aria-invalid:focus:border-danger disabled:cursor-not-allowed disabled:bg-surface disabled:text-fg-muted",
        className,
      )}
    />
  );
});
