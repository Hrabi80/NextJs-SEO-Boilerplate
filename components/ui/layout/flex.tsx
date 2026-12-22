import { createElement } from "react";

import { cn } from "@/lib/cn";

import {
  addChoices,
  addGaps,
  alignments,
  at,
  justifications,
  responsiveEntries,
  type Align,
  type GapProps,
  type Justify,
  type LayoutRules,
} from "./responsive";
import type { LayoutElement, LayoutProps, ResponsiveValue } from "./types";

const directions = {
  row: "row",
  "row-reverse": "row-reverse",
  column: "column",
  "column-reverse": "column-reverse",
} as const;
const wrapping = {
  nowrap: "nowrap",
  wrap: "wrap",
  "wrap-reverse": "wrap-reverse",
} as const;
const displays = { true: "inline-flex", false: "flex" } as const;

type FlexLayout = GapProps & {
  align?: ResponsiveValue<Align>;
  justify?: ResponsiveValue<Justify>;
  direction?: ResponsiveValue<keyof typeof directions>;
  wrap?: ResponsiveValue<keyof typeof wrapping>;
  inline?: ResponsiveValue<boolean>;
};

type StackLayout = Pick<FlexLayout, "align" | "justify" | "gap">;
type GroupLayout = StackLayout &
  Pick<FlexLayout, "wrap"> & {
    grow?: ResponsiveValue<boolean>;
    preventGrowOverflow?: boolean;
  };

export type FlexProps<Element extends LayoutElement = "div"> = LayoutProps<Element, FlexLayout>;
export type StackProps<Element extends LayoutElement = "div"> = LayoutProps<Element, StackLayout>;
export type GroupProps<Element extends LayoutElement = "div"> = LayoutProps<Element, GroupLayout>;

function renderFlex<Element extends LayoutElement>(
  {
    component,
    className,
    style,
    direction,
    align,
    justify,
    wrap,
    inline,
    gap,
    rowGap,
    columnGap,
    ...native
  }: FlexProps<Element>,
  rules: LayoutRules,
) {
  addChoices(rules, "direction", direction, directions);
  addChoices(rules, "align", align, alignments);
  addChoices(rules, "justify", justify, justifications);
  addChoices(rules, "wrap", wrap, wrapping);
  addChoices(rules, "display", inline, displays);
  addGaps(rules, { gap, rowGap, columnGap });

  // The public generic checks native props and the ref for the chosen tag.
  return createElement(component ?? "div", {
    ...native,
    className: cn(...rules.classes, className),
    style: { ...rules.style, ...style },
  });
}

export function Flex<Element extends LayoutElement = "div">(props: FlexProps<Element>) {
  return renderFlex<Element>(props, { classes: ["cs-layout-flex"], style: {} });
}

export function Stack<Element extends LayoutElement = "div">(props: StackProps<Element>) {
  return renderFlex<Element>(props as FlexProps<Element>, {
    classes: ["cs-layout-flex", "cs-layout-stack"],
    style: {},
  });
}

export function Group<Element extends LayoutElement = "div">({
  grow,
  preventGrowOverflow = true,
  ...props
}: GroupProps<Element>) {
  const rules: LayoutRules = { classes: ["cs-layout-flex", "cs-layout-group"], style: {} };
  const growthEntries = responsiveEntries(grow);
  if (growthEntries.some(([, value]) => value === true)) {
    rules.classes.push("cs-layout-group-grow");
    const growClass = preventGrowOverflow ? "cs-layout-grow-equal" : "cs-layout-grow-intrinsic";
    for (const [breakpoint, enabled] of growthEntries) {
      rules.classes.push(at(breakpoint, enabled ? growClass : "cs-layout-grow-off"));
    }
  }
  return renderFlex<Element>(props as FlexProps<Element>, rules);
}
