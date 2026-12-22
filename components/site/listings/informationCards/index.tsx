import { CSCard, CSHeading, CSText } from "@/components/ui";

export type CSInformationCardItem = {
  id: string;
  title: string;
  description: string;
};

type CSInformationCardsProps = {
  items: CSInformationCardItem[];
};

export function CSInformationCards({ items }: CSInformationCardsProps) {
  return (
    <div className="mt-16 grid items-start gap-5 lg:mt-24 lg:grid-cols-3">
      {items.map(({ id, title, description }) => (
        <CSCard key={id} tone="surface" padding="lg">
          <CSHeading as="h2" size="h4">
            {title}
          </CSHeading>
          <CSText size="body-sm" tone="muted" className="mt-3">
            {description}
          </CSText>
        </CSCard>
      ))}
    </div>
  );
}
