export const colorTokens = [
  "canvas",
  "surface",
  "elevated",
  "inverse",
  "inverse-hover",
  "fg",
  "fg-muted",
  "fg-subtle",
  "fg-inverse",
  "fg-inverse-muted",
  "on-brand",
  "link",
  "line",
  "line-strong",
  "brand",
  "brand-hover",
  "brand-subtle",
  "accent",
  "accent-fg",
  "accent-subtle",
  "control",
  "control-hover",
  "danger",
] as const;
export const radiusTokens = ["xs", "sm", "md", "nav", "lg", "card", "xl", "xxl", "full"] as const;
export const textSizes = [
  "hero",
  "display-lg",
  "display-md",
  "h1",
  "h2",
  "h3",
  "h4",
  "body-lg",
  "body",
  "body-sm",
  "label-lg",
  "label",
  "label-sm",
] as const;
export const logoVersions = ["color", "dark", "mono", "reversed"] as const;
export const containerSizes = ["sm", "md", "lg", "xl"] as const;
export const motionDelayTokens = ["menu", "menu-close"] as const;
export const motionDelayMs = { menu: 100, "menu-close": 280 } as const;
export type ColorToken = (typeof colorTokens)[number];
export type RadiusToken = (typeof radiusTokens)[number];
export type TextSize = (typeof textSizes)[number];
export type LogoVersion = (typeof logoVersions)[number];
export type ContainerSize = (typeof containerSizes)[number];
export const colorClasses: Record<ColorToken, { bg: string; text: string; border: string }> = {
  canvas: { bg: "bg-canvas", text: "text-fg", border: "border-line" },
  surface: { bg: "bg-surface", text: "text-fg", border: "border-line" },
  elevated: { bg: "bg-elevated", text: "text-fg", border: "border-line" },
  inverse: { bg: "bg-inverse", text: "text-fg-inverse", border: "border-line" },
  "inverse-hover": { bg: "bg-inverse-hover", text: "text-fg", border: "border-line" },
  fg: { bg: "bg-fg", text: "text-fg", border: "border-line" },
  "fg-muted": { bg: "bg-fg-muted", text: "text-fg-muted", border: "border-line" },
  "fg-subtle": { bg: "bg-fg-subtle", text: "text-fg-subtle", border: "border-line" },
  "fg-inverse": { bg: "bg-fg-inverse", text: "text-fg-inverse", border: "border-line" },
  "fg-inverse-muted": {
    bg: "bg-fg-inverse-muted",
    text: "text-fg-inverse-muted",
    border: "border-line",
  },
  "on-brand": { bg: "bg-on-brand", text: "text-on-brand", border: "border-line" },
  link: { bg: "bg-link", text: "text-link", border: "border-link" },
  line: { bg: "bg-line", text: "text-fg", border: "border-line" },
  "line-strong": { bg: "bg-line-strong", text: "text-fg", border: "border-line-strong" },
  brand: { bg: "bg-brand", text: "text-brand", border: "border-brand" },
  "brand-hover": { bg: "bg-brand-hover", text: "text-brand-hover", border: "border-brand-hover" },
  "brand-subtle": { bg: "bg-brand-subtle", text: "text-brand", border: "border-brand" },
  accent: { bg: "bg-accent", text: "text-accent", border: "border-accent" },
  "accent-fg": { bg: "bg-accent-fg", text: "text-accent-fg", border: "border-accent" },
  "accent-subtle": { bg: "bg-accent-subtle", text: "text-accent", border: "border-accent" },
  control: { bg: "bg-control", text: "text-fg", border: "border-line" },
  "control-hover": { bg: "bg-control-hover", text: "text-fg", border: "border-line" },
  danger: { bg: "bg-danger", text: "text-danger", border: "border-danger" },
};
export const textSizeClasses: Record<TextSize, string> = {
  hero: "text-hero",
  "display-lg": "text-display-lg",
  "display-md": "text-display-md",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
  "body-lg": "text-body-lg",
  body: "text-body",
  "body-sm": "text-body-sm",
  "label-lg": "text-label-lg",
  label: "text-label",
  "label-sm": "text-label-sm",
};
