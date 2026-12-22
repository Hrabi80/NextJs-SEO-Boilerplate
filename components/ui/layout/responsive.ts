import {
  layoutBreakpoints,
  type Breakpoint,
  type LayoutStyle,
  type ResponsiveValue,
} from "./types";

const spacing = {
  xs: "var(--cs-space-2)",
  sm: "var(--cs-space-3)",
  md: "var(--cs-space-4)",
  lg: "var(--cs-space-6)",
  xl: "var(--cs-space-8)",
} as const;

type LengthUnit =
  | "px"
  | "cm"
  | "mm"
  | "Q"
  | "in"
  | "pc"
  | "pt"
  | "em"
  | "rem"
  | "ex"
  | "rex"
  | "cap"
  | "rcap"
  | "ch"
  | "rch"
  | "ic"
  | "ric"
  | "lh"
  | "rlh"
  | `${"" | "s" | "l" | "d"}v${"w" | "h" | "i" | "b" | "min" | "max"}`
  | `cq${"w" | "h" | "i" | "b" | "min" | "max"}`
  | "%";
type LengthFunction = `${"calc" | "min" | "max" | "clamp"}(${string})` | `var(--${string})`;

export type SpacingToken = keyof typeof spacing;
export type LayoutSpacing = SpacingToken | number | "0" | `${number}${LengthUnit}` | LengthFunction;

const lengthPattern =
  /^(?:\+?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?)(?:px|cm|mm|q|in|pc|pt|r?(?:em|ex|cap|ch|ic|lh)|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|%)$/i;

export function resolveSpacing(value: LayoutSpacing): string | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  }
  if (typeof value !== "string") return;
  if (Object.hasOwn(spacing, value)) return spacing[value as SpacingToken];
  if (value === "0" || lengthPattern.test(value)) return value;

  // CSS evaluates function syntax and resolves custom properties in the browser.
  if (
    /^(?:(?:calc|min|max|clamp)\([\s\S]+|var\(--[\w-]+(?:,[\s\S]*)?)\)$/.test(value) &&
    !/[;{}]/.test(value)
  ) {
    return value;
  }
}

export function responsiveEntries<T extends string | number | boolean>(
  value: ResponsiveValue<T> | undefined,
): [Breakpoint, T][] {
  if (value === undefined || value === null) return [];
  if (typeof value !== "object") return [["xs", value]];

  const entries: [Breakpoint, T][] = [];
  for (const breakpoint of layoutBreakpoints) {
    const entry = value[breakpoint];
    if (entry !== undefined) entries.push([breakpoint, entry]);
  }
  return entries;
}

export type LayoutRules = { classes: string[]; style: LayoutStyle };

export const at = (breakpoint: Breakpoint, utility: string) =>
  breakpoint === "xs" ? utility : `${breakpoint}:${utility}`;

// layout.css registers the finite utility candidates with Tailwind.
export function addChoices<T extends string | boolean>(
  rules: LayoutRules,
  property: string,
  value: ResponsiveValue<T> | undefined,
  choices: Readonly<Record<`${T}`, string>>,
) {
  for (const [breakpoint, entry] of responsiveEntries(value)) {
    const key = String(entry) as `${T}`;
    if (Object.hasOwn(choices, key)) {
      rules.classes.push(at(breakpoint, `[--cs-layout-${property}:${choices[key]}]`));
    }
  }
}

type VariableProperty = "gap" | "row-gap" | "column-gap" | "columns" | "span" | "row-span" | "offset" | "order";

export function addVariables<T extends string | number | boolean>(
  rules: LayoutRules,
  property: VariableProperty,
  value: ResponsiveValue<T> | undefined,
  resolve: (value: T) => string | undefined,
) {
  for (const [breakpoint, entry] of responsiveEntries(value)) {
    const resolved = resolve(entry);
    if (resolved === undefined) continue;

    const variable = `--cs-layout-${property}-${breakpoint}` as const;
    rules.style[variable] = resolved;
    if (breakpoint !== "xs") {
      rules.classes.push(at(breakpoint, `[--cs-layout-${property}:var(${variable})]`));
    }
  }
}

export type GapProps = {
  gap?: ResponsiveValue<LayoutSpacing>;
  rowGap?: ResponsiveValue<LayoutSpacing>;
  columnGap?: ResponsiveValue<LayoutSpacing>;
};

export function addGaps(rules: LayoutRules, { gap, rowGap, columnGap }: GapProps) {
  addVariables(rules, "gap", gap, resolveSpacing);
  addVariables(rules, "row-gap", rowGap, resolveSpacing);
  addVariables(rules, "column-gap", columnGap, resolveSpacing);
}

export const alignments = {
  "flex-start": "flex-start",
  "flex-end": "flex-end",
  start: "start",
  end: "end",
  center: "center",
  stretch: "stretch",
  baseline: "baseline",
} as const;

export const justifications = {
  "flex-start": "flex-start",
  "flex-end": "flex-end",
  start: "start",
  end: "end",
  center: "center",
  "space-between": "space-between",
  "space-around": "space-around",
  "space-evenly": "space-evenly",
} as const;

export const growth = { true: "1", false: "0" } as const;
export type Align = keyof typeof alignments;
export type Justify = keyof typeof justifications;
