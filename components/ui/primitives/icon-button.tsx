import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CSIconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "brand" | "accent" | "danger" | "neutral" | "ghost";
  "aria-label": string;
  children: ReactNode;
};
export const CSIconButton = forwardRef<HTMLButtonElement, CSIconButtonProps>(function CSIconButton(
  { variant = "neutral", className, ...props },
  ref,
) {
  const styles = {
    brand: "bg-brand text-on-brand hover:bg-brand-hover",
    accent: "bg-accent text-on-brand",
    danger: "bg-danger text-on-brand",
    neutral: "bg-control text-fg hover:bg-control-hover",
    ghost: "bg-transparent text-fg hover:bg-surface",
  };
  return (
    <button
      {...props}
      ref={ref}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full focus-visible:shadow-focus",
        styles[variant],
        className,
      )}
    />
  );
});
