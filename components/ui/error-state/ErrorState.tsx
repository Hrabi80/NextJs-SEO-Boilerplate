import { CSButton, CSHeading, CSSection } from "@/components/ui";
import { Container, Group } from "@/components/ui/layout";

export type ErrorStateProps = {
  label: string;
  title: string;
  description: string;
  retryLabel: string;
  homeLabel: string;
  homeHref: string;
  /** Accessible name for the recovery actions group. */
  actionsLabel: string;
  onRetry: () => void;
};

/**
 * Presentational fallback for error boundaries. It takes every string as a prop
 * so it also works in `global-error`, where translation providers are unavailable.
 */
export function ErrorState(props: ErrorStateProps) {
  return (
    <CSSection spacing="lg">
      <Container size="sm">
        <div role="alert" className="mx-auto max-w-2xl py-12 text-center">
          <p className="mb-3 text-label-lg text-accent-fg">{props.label}</p>
          <CSHeading as="h1" size="display-md">
            {props.title}
          </CSHeading>
          <p className="mx-auto mt-5 max-w-xl text-body-lg text-fg-muted">{props.description}</p>
          <Group
            role="group"
            aria-label={props.actionsLabel}
            align="stretch"
            justify="center"
            gap="sm"
            className="mt-9"
          >
            <CSButton onClick={props.onRetry}>{props.retryLabel}</CSButton>
            <CSButton href={props.homeHref} variant="secondary">
              {props.homeLabel}
            </CSButton>
          </Group>
        </div>
      </Container>
    </CSSection>
  );
}
