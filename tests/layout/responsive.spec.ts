import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Flex, Grid, GridCol, Group, Stack } from "@/components/ui/layout";
import {
  addVariables,
  resolveSpacing,
  responsiveEntries,
  type LayoutRules,
  type LayoutSpacing,
} from "@/components/ui/layout/responsive";

test("normalizes scalar and ordered breakpoint entries without losing false or zero", () => {
  expect(responsiveEntries(undefined)).toEqual([]);
  expect(responsiveEntries(0)).toEqual([["xs", 0]]);
  expect(responsiveEntries(false)).toEqual([["xs", false]]);
  expect(responsiveEntries({ xl: true, md: false })).toEqual([
    ["md", false],
    ["xl", true],
  ]);
  expect(responsiveEntries({ lg: "lg", xs: "sm", md: "md" })).toEqual([
    ["xs", "sm"],
    ["md", "md"],
    ["lg", "lg"],
  ]);
});

test("resolves tokens, pixels and CSS lengths and skips invalid spacing", () => {
  expect(resolveSpacing("md")).toBe("var(--cs-space-4)");
  expect(resolveSpacing(4)).toBe("4px");
  expect(resolveSpacing(0)).toBe("0px");
  expect(resolveSpacing("2rem")).toBe("2rem");
  expect(resolveSpacing("5%")).toBe("5%");
  expect(resolveSpacing("var(--example, 12px)")).toBe("var(--example, 12px)");
  expect(resolveSpacing("calc(2rem + 1px)")).toBe("calc(2rem + 1px)");
  expect(resolveSpacing(-4)).toBeUndefined();
  expect(resolveSpacing(Infinity)).toBeUndefined();
  expect(resolveSpacing("extra-large" as LayoutSpacing)).toBeUndefined();
  expect(resolveSpacing("12" as LayoutSpacing)).toBeUndefined();

  const rules: LayoutRules = { classes: [], style: {} };
  addVariables(rules, "gap", { sm: -1, md: 0, xl: "xl" }, resolveSpacing);
  expect(rules.classes).toHaveLength(2);
  expect(rules.style).toEqual({
    "--cs-layout-gap-md": "0px",
    "--cs-layout-gap-xl": "var(--cs-space-8)",
  });
});

test("renders semantic tags and native attributes and consumes layout props", () => {
  const html = renderToStaticMarkup(
    createElement(
      Stack<"section">,
      { component: "section", id: "items", "aria-labelledby": "title" },
      createElement(
        Group,
        { grow: false, preventGrowOverflow: false, "aria-label": "Actions" },
        createElement(
          Flex<"a">,
          {
            component: "a",
            href: "/contact",
            className: "underline",
            style: { opacity: 0.5 },
            direction: "column",
          },
          "Contact",
        ),
      ),
      createElement(
        Grid<"ul">,
        { component: "ul", columns: 5, gutter: "md" },
        createElement(
          Grid.Col<"li">,
          { component: "li", span: 2, offset: 1, order: -1, align: "end", value: 2 },
          "One",
        ),
      ),
    ),
  );

  expect(Grid.Col).toBe(GridCol);
  expect(html).toContain('<section id="items" aria-labelledby="title"');
  expect(html).toContain('aria-label="Actions"');
  expect(html).toContain('href="/contact"');
  expect(html).toContain("underline");
  expect(html).toContain("opacity:0.5");
  expect(html).toContain("<ul");
  expect(html).toContain('<li value="2"');
  expect(html).not.toMatch(
    / (?:gap|gutter|columns|span|offset|order|align|direction|grow|preventGrowOverflow)=/,
  );
});
