import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
/** Native checkbox. Use inside `<CSField layout="inline">` for its label, hint and error. */
export type CSCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
export const CSCheckbox = forwardRef<HTMLInputElement, CSCheckboxProps>(function CSCheckbox(
  { className, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      className={cn(
        "size-5 shrink-0 cursor-pointer rounded-xs border-line-strong accent-brand focus-visible:shadow-focus",
        "aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-danger disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    />
  );
});
