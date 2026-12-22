import { Group } from "@/components/ui/layout";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CSArrow, CSText } from "@/components/ui";

export type CSFlowStep = {
  title: string;
  /** Optional second line under the step title. */
  text?: string;
  icon: ReactNode;
  /** Short status pill shown at the end of the row. */
  status?: string;
  tone?: "brand" | "accent";
};
export type CSFlowStepsProps = {
  /** Optional uppercase label above the steps. */
  title?: string;
  /** Rendered top to bottom, joined by downward arrows. */
  items: CSFlowStep[];
  className?: string;
};

const toneClasses = {
  brand: { icon: "bg-brand-subtle text-fg", status: "bg-brand-subtle text-fg" },
  accent: { icon: "bg-accent-subtle text-accent-fg", status: "bg-accent-subtle text-accent-fg" },
};

/** Surface panel listing a short sequence of steps as connected rows. */
export function CSFlowSteps({ title, items, className }: CSFlowStepsProps) {
  return (
    <div className={cn("rounded-card bg-surface p-6 sm:p-8", className)}>
      {title && (
        <CSText size="label" className="mb-6 uppercase ltr:tracking-wider">
          {title}
        </CSText>
      )}
      <ol>
        {items.map(({ title: stepTitle, text, icon, status, tone = "brand" }, index) => (
          <li key={stepTitle}>
            {/* CSArrow mirrors under RTL, so it rotates the other way there to keep pointing down. */}
            {index > 0 && (
              <CSArrow size={20} className="mx-auto my-2 block rotate-90 text-fg-subtle rtl:-rotate-90" />
            )}
            <Group wrap="nowrap" justify="space-between" className="rounded-lg bg-elevated p-4">
              <Group wrap="nowrap" gap="sm">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-sm",
                    toneClasses[tone].icon,
                  )}
                >
                  {icon}
                </span>
                <div>
                  <CSText size="label-lg">{stepTitle}</CSText>
                  {text && (
                    <CSText size="label-sm" tone="muted" className="mt-1">
                      {text}
                    </CSText>
                  )}
                </div>
              </Group>
              {status && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-label-sm",
                    toneClasses[tone].status,
                  )}
                >
                  {status}
                </span>
              )}
            </Group>
          </li>
        ))}
      </ol>
    </div>
  );
}
