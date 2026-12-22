import Link from "next/link";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { colorClasses, type ColorToken } from "@/lib/design-tokens";

export type CSButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  variant?: "primary" | "secondary" | "inverted" | "outlined" | "ghost";
  size?: "sm" | "md" | "lg";
  text?: string;
  href?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  bgColor?: ColorToken;
  color?: ColorToken;
};
export function CSButton({
  variant = "primary",
  size = "md",
  text,
  href,
  iconLeft,
  iconRight,
  fullWidth,
  loading,
  disabled,
  className,
  children,
  bgColor,
  color,
  type = "button",
  ...props
}: CSButtonProps) {
  const variants = {
    primary: "bg-brand text-on-brand hover:bg-brand-hover",
    secondary: "bg-control text-fg hover:bg-control-hover",
    inverted: "bg-inverse text-fg-inverse hover:bg-inverse-hover",
    outlined: "border-line-strong bg-transparent text-fg hover:bg-surface",
    ghost: "bg-transparent text-fg hover:bg-surface",
  };
  const sizes = {
    sm: "cs-button-size-sm text-label",
    md: "cs-button-size-md text-label-lg",
    lg: "cs-button-size-lg text-body",
  };
  const classes = cn(
    "cs-button rounded-full font-semibold focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50",
    sizes[size],
    bgColor && colorClasses[bgColor].bg,
    color && colorClasses[color].text,
    !bgColor && variants[variant],
    fullWidth && "w-full",
    className,
  );
  const content = (
    <>
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent"
        />
      )}
      {iconLeft}
      {text ?? children}
      {iconRight}
    </>
  );
  if (href)
    return (
      <Link
        href={href}
        className={classes}
        aria-busy={loading || undefined}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {content}
      </Link>
    );
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
    >
      {content}
    </button>
  );
}
