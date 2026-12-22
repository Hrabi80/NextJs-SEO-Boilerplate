import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type CSLinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "href"> & {
  href: string;
  chevron?: boolean;
};
export function CSLink({ href, chevron, className, children, ...props }: CSLinkProps) {
  return (
    <Link
      href={href}
      {...props}
      className={cn(
        "text-link underline-offset-4 hover:underline focus-visible:rounded-xs",
        className,
      )}
    >
      {children}
      {chevron && (
        <span aria-hidden="true" className="ms-1">
          ›
        </span>
      )}
    </Link>
  );
}
