import type { ComponentPropsWithRef, CSSProperties, JSX } from "react";

export const layoutBreakpoints = ["xs", "sm", "md", "lg", "xl"] as const;

export type Breakpoint = (typeof layoutBreakpoints)[number];
export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>;

export type LayoutElement = keyof JSX.IntrinsicElements;

export type LayoutStyle = CSSProperties & { [key: `--${string}`]: string | number | undefined };

export type LayoutProps<Element extends LayoutElement, Props> = Props & {
  component?: Element;
  style?: LayoutStyle;
} & Omit<ComponentPropsWithRef<NoInfer<Element>>, keyof Props | "component" | "style">;
