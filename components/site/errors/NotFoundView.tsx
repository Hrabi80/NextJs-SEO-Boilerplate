import { Group } from "@/components/ui/layout";
import { CSButton, CSHeading, CSSection } from "@/components/ui";
import { Container } from "@/components/ui/layout";

export type NotFoundViewProps = {
  errorLabel: string;
  title: string;
  description: string;
  homeLabel: string;
  contactLabel: string;
  homeHref: string;
  contactHref: string;
};

export function NotFoundView(props: NotFoundViewProps) {
  return (
    <CSSection spacing="lg">
      <Container size="sm">
        <div className="mx-auto max-w-2xl py-12 text-center">
          <p aria-hidden="true" className="mb-6 text-display-lg font-semibold tracking-tight text-brand">404</p>
          <p className="mb-3 text-label-lg text-accent-fg">{props.errorLabel}</p>
          <CSHeading as="h1" size="display-md">{props.title}</CSHeading>
          <p className="mx-auto mt-5 max-w-xl text-body-lg text-fg-muted">{props.description}</p>
          <Group
            aria-label={props.errorLabel}
            component="nav"
            align="stretch"
            justify="center"
            gap="sm"
            className="mt-9"
          >
            <CSButton href={props.homeHref}>{props.homeLabel}</CSButton>
            <CSButton href={props.contactHref} variant="secondary">{props.contactLabel}</CSButton>
          </Group>
        </div>
      </Container>
    </CSSection>
  );
}
