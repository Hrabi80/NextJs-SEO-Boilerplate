import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** `error` marks a standalone control invalid; inside `CSField`, pass the message to the field instead. */
type FormBase = { error?: boolean; className?: string };
export type CSTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FormBase;
export const CSTextarea = forwardRef<HTMLTextAreaElement, CSTextareaProps>(function CSTextarea(
  { error, className, ...props },
  ref,
) {
  return (
    <textarea
      {...props}
      ref={ref}
      aria-invalid={props["aria-invalid"] ?? (error || undefined)}
      className={cn(
        "min-h-32 w-full rounded-lg border border-line-strong bg-canvas p-4 text-fg placeholder:text-fg-muted focus:border-brand focus:shadow-focus",
        "aria-invalid:border-danger aria-invalid:focus:border-danger disabled:cursor-not-allowed disabled:bg-surface disabled:text-fg-muted",
        className,
      )}
    />
  );
});
