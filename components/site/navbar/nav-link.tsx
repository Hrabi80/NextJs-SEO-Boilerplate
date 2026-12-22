"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useActivePath } from "./use-active-path";

type NavLinkProps = { href: string; children: ReactNode; className?: string };

/** Top-level navigation link that marks the current section. */
export function NavLink({ href, children, className }: NavLinkProps) {
  const isActive = useActivePath();
  return (
    <Link
      href={href}
      aria-current={isActive(href, { exact: true }) ? "page" : undefined}
      className={cn(className, isActive(href) ? "text-link" : "text-fg")}
    >
      {children}
    </Link>
  );
}
