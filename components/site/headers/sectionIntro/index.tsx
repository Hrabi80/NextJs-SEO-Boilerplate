import { Stack } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSEyebrow, CSHeading, CSText } from "@/components/ui";

export type CSSectionIntroProps = {
  title: string;
  /** Unique id so the parent section can reference the heading via `aria-labelledby`. */
  titleId: string;
  kicker?: string;
  /** Supporting copy under the title. Pass an array to render several paragraphs. */
  intro?: string | string[];
  /** `center` centers the block and its text; use it for section headers above symmetric grids. */
  align?: "start" | "center";
  className?: string;
};

/** Header props shared by every section component that renders a `CSSectionIntro`. */
export type CSSectionHeaderProps = Omit<CSSectionIntroProps, "className" | "align">;

/** Section header: kicker, h2 title and optional intro paragraphs above the section content. */
export function CSSectionIntro({
  title,
  titleId,
  kicker,
  intro,
  align = "start",
  className,
}: CSSectionIntroProps) {
  const paragraphs = intro === undefined ? [] : Array.isArray(intro) ? intro : [intro];
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
      <CSHeading id={titleId} as="h2" size="h1" className="mt-4 text-balance">
        {title}
      </CSHeading>
      {paragraphs.length > 0 && (
        <Stack className="mt-6">
          {paragraphs.map((paragraph) => (
            <CSText key={paragraph} size="body-lg" tone="muted">
              {paragraph}
            </CSText>
          ))}
        </Stack>
      )}
    </div>
  );
}
