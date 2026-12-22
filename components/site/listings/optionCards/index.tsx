import { Grid } from "@/components/ui/layout";
import { CSCard, CSCheckList, CSHeading, CSText } from "@/components/ui";
import { CSFlowChips } from "@/components/site/FlowChips";

export type CSOptionCard = {
  title: string;
  text: string;
  /** Stages of the option's flow, drawn as chips at the top of the card. */
  diagram: string[];
  /** Label above the checklist, e.g. "Best suited for:". */
  listTitle: string;
  points: string[];
};
export type CSOptionCardsProps = {
  /** Usually two options compared side by side. */
  items: CSOptionCard[];
  className?: string;
};

/** Side-by-side cards describing alternative options, each with a flow diagram and a checklist. */
export function CSOptionCards({ items, className }: CSOptionCardsProps) {
  return (
    <Grid component="ul" columns={2} gap="xl" className={className}>
      {items.map((item) => (
        <Grid.Col key={item.title} component="li" span={{ md: 1 }}>
          <CSCard tone="surface" padding="lg" className="h-full">
            <CSFlowChips items={item.diagram} />
            <CSHeading as="h3" size="h4" className="mt-8">
              {item.title}
            </CSHeading>
            <CSText tone="muted" className="mt-3">
              {item.text}
            </CSText>
            <CSText size="label-lg" className="mt-6">
              {item.listTitle}
            </CSText>
            <CSCheckList items={item.points} className="mt-3" />
          </CSCard>
        </Grid.Col>
      ))}
    </Grid>
  );
}
