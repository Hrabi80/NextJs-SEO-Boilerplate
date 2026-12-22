import { siteConfig } from "@/config/site";
import { type LogoVersion } from "@/lib/design-tokens";
import { cn } from "@/lib/cn";
const shapes = {
  main: [
    [8, 8, 84, 84, 22],
    [8, 38, 54, 54, 15],
    [8, 64, 28, 28, 9],
  ],
  secondary: [
    [56, 30, 34, 34, 13],
    [8, 10, 44, 44, 16],
    [22, 58, 30, 30, 11],
  ],
} as const;

export type CSLogoProps = {
  type?: "main" | "secondary";
  layout?: "symbol" | "lockup";
  version?: LogoVersion;
  size?: number;
  animated?: boolean;
  title?: string;
  className?: string;
};
export function CSLogo({
  type = "main",
  layout = "symbol",
  version = "color",
  size = 48,
  animated = false,
  title = siteConfig.name,
  className,
}: CSLogoProps) {
  const current = shapes[type];
  const decorative = title.length === 0;
  const color = (part: "tint" | "blue" | "orange") => `var(--cs-logo-${version}-${type}-${part})`;
  return (
    <span
      data-type={type}
      className={cn("cs-logo inline-flex items-center gap-3", className)}
      style={{ color: `var(--cs-logo-${version}-wordmark)` }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative || undefined}
    >
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 100 100">
        {current.map((shape, index) => {
          const p = ["tint", "blue", "orange"][index] as "tint" | "blue" | "orange";
          return (
            <rect
              key={p}
              className={animated ? "cs-logo-node" : undefined}
              x={shape[0]}
              y={shape[1]}
              width={shape[2]}
              height={shape[3]}
              rx={shape[4]}
              fill={color(p)}
            />
          );
        })}
      </svg>
      {layout === "lockup" && (
        <span style={{ fontSize: size * 0.75, fontWeight: 600, letterSpacing: "-.035em" }}>
          {siteConfig.name}
        </span>
      )}
    </span>
  );
}
