import type { ReactNode } from "react";
import { CSHeading, CSText } from "@/components/ui";

type CSArticleEmptyStateProps = {
  title: string;
  text: string;
  /** Optional call to action, such as a `CSButton` link or button. */
  action?: ReactNode;
};

/** Message shown in place of the article grid when there is nothing to list. */
export function CSArticleEmptyState({ title, text, action }: CSArticleEmptyStateProps) {
  return (
    <div className="rounded-card bg-surface px-6 py-16 text-center">
      <CSHeading as="h2" size="h3">
        {title}
      </CSHeading>
      <CSText tone="muted" className="mx-auto mt-3 max-w-xl">
        {text}
      </CSText>
      {action}
    </div>
  );
}
