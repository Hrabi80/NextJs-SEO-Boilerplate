import { createElement } from "react";

import { cn } from "@/lib/cn";

import {
  addChoices,
  addGaps,
  addVariables,
  alignments,
  at,
  growth,
  justifications,
  responsiveEntries,
  type Align,
  type GapProps,
  type Justify,
  type LayoutRules,
  type LayoutSpacing,
} from "./responsive";
import type { LayoutElement, LayoutProps, ResponsiveValue } from "./types";

export type GridSpan = number | "auto" | "content";

type GridLayout = GapProps & {
  columns?: ResponsiveValue<number>;
  /** Use CSS Grid for two-dimensional track placement. Existing grids use flex. */
  mode?: "flex" | "tracks";
  gutter?: ResponsiveValue<LayoutSpacing>;
  align?: ResponsiveValue<Align>;
  justify?: ResponsiveValue<Justify>;
  grow?: ResponsiveValue<boolean>;
};

type ColumnLayout = {
  span?: ResponsiveValue<GridSpan>;
  /** Block-axis span in a parent with mode="tracks". */
  rowSpan?: ResponsiveValue<number>;
  offset?: ResponsiveValue<number>;
  order?: ResponsiveValue<number>;
  align?: ResponsiveValue<Align | "auto">;
};

export type GridProps<Element extends LayoutElement = "div"> = LayoutProps<Element, GridLayout>;
export type GridColProps<Element extends LayoutElement = "div"> = LayoutProps<
  Element,
  ColumnLayout
>;

const columnAlignments = { ...alignments, auto: "auto" } as const;
const integer = (value: number) => (Number.isSafeInteger(value) ? String(value) : undefined);
const offsetValue = (value: number) => (value >= 0 ? integer(value) : undefined);
const isSpan = (value: GridSpan): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;

function GridRoot<Element extends LayoutElement = "div">({
  component,
  className,
  style,
  columns,
  mode = "flex",
  gap,
  gutter,
  rowGap,
  columnGap,
  align,
  justify,
  grow,
  ...native
}: GridProps<Element>) {
  const rules: LayoutRules = { classes: ["cs-layout-grid"], style: {} };
  if (mode === "tracks") rules.classes.push("cs-layout-tracks");
  addVariables(rules, "columns", columns, (value) => (isSpan(value) ? String(value) : undefined));
  addGaps(rules, { gap: gap ?? gutter, rowGap, columnGap });
  addChoices(rules, "align", align, alignments);
  addChoices(rules, "justify", justify, justifications);
  addChoices(rules, "grow", grow, growth);

  return createElement(component ?? "div", {
    ...native,
    className: cn(...rules.classes, className),
    style: { ...rules.style, ...style },
  });
}

export function GridCol<Element extends LayoutElement = "div">({
  component,
  className,
  style,
  span,
  rowSpan,
  offset,
  order,
  align,
  ...native
}: GridColProps<Element>) {
  const rules: LayoutRules = { classes: ["cs-layout-col"], style: {} };
  addVariables(rules, "span", span, (value) => (isSpan(value) ? String(value) : undefined));
  addVariables(rules, "row-span", rowSpan, (value) => (isSpan(value) ? String(value) : undefined));
  addVariables(rules, "offset", offset, offsetValue);
  addVariables(rules, "order", order, integer);
  addChoices(rules, "align", align, columnAlignments);

  // The CSS modes jointly control the flex basis, growth and offset limit.
  for (const [breakpoint, value] of responsiveEntries(span)) {
    const mode = isSpan(value) ? "fixed" : value;
    if (mode === "auto" || mode === "content" || (mode === "fixed" && breakpoint !== "xs")) {
      rules.classes.push(at(breakpoint, `cs-layout-span-${mode}`));
    }
  }

  return createElement(component ?? "div", {
    ...native,
    className: cn(...rules.classes, className),
    style: { ...rules.style, ...style },
  });
}

export const Grid = /* @__PURE__ */ Object.assign(GridRoot, { Col: GridCol });
