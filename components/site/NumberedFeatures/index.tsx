import { CSHeading, CSEyebrow, CSSection, CSText } from "@/components/ui";
import { Container } from "@/components/ui/layout";
import { Grid } from "@/components/ui/layout";

export type NumberedFeature = { title: string; text: string };
export type NumberedFeaturesProps = {
  title: string;
  /** Rendered in order and numbered 01, 02, … */
  items: NumberedFeature[];
  /** Unique id linking the section landmark to its heading. */
  titleId: string;
  kicker?: string;
  intro?: string;
  className?: string;
};

/** Section with a title block on one side and a numbered two-column list of features on the other. */
export function NumberedFeatures({
  title,
  items,
  titleId,
  kicker,
  intro,
  className,
}: NumberedFeaturesProps) {
  return (
    <CSSection spacing="md" aria-labelledby={titleId} className={className}>
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          {kicker && <CSEyebrow>{kicker}</CSEyebrow>}
          <CSHeading id={titleId} as="h2" size="h1" className="mt-4 text-balance">
            {title}
          </CSHeading>
          {intro && (
            <CSText size="body-lg" tone="muted" className="mt-6 max-w-md">
              {intro}
            </CSText>
          )}
        </div>
        <Grid component="ol" columns={2} columnGap="var(--cs-space-10)" rowGap="var(--cs-space-12)">
          {items.map((item, index) => (
            <Grid.Col
              key={item.title}
              component="li"
              span={{ sm: 1 }}
              className="border-t border-line-strong pt-8"
            >
              <span aria-hidden="true" className="text-label text-accent-fg">
                {String(index + 1).padStart(2, "0")}
              </span>
              <CSHeading as="h3" size="h4" className="mt-4">
                {item.title}
              </CSHeading>
              <CSText tone="muted" className="mt-3">
                {item.text}
              </CSText>
            </Grid.Col>
          ))}
        </Grid>
      </Container>
    </CSSection>
  );
}
