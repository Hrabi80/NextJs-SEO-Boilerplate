import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Group, Stack } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSErrorIcon } from "../../icons";

export type CSFieldProps = {
  /** Id given to the single child control; also prefixes the hint and error ids. */
  id: string;
  label: ReactNode;
  /** Help text, linked to the control with `aria-describedby`. */
  hint?: ReactNode;
  /** Localized error message. Marks the control `aria-invalid` and links the message to it. */
  error?: ReactNode;
  /**
   * Shows the required indicator and sets `aria-required` on the control. Validation is never
   * left to the browser: a native `required` on the control is converted to `aria-required`.
   */
  required?: boolean;
  /** `inline` places a checkbox or radio before its label; `stacked` (default) puts the label above. */
  layout?: "stacked" | "inline";
  children: ReactNode;
  className?: string;
};

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-required"?: boolean;
  required?: boolean;
};

/**
 * Labels one form control and wires its accessibility attributes: `id`, `aria-describedby`
 * (error, hint and any ids the control already had), `aria-invalid` and `aria-required`.
 * The error appears directly under the control, before the hint.
 * Server-component friendly: no state, no client JavaScript.
 */
export function CSField({
  id,
  label,
  hint,
  error,
  required,
  layout = "stacked",
  children,
  className,
}: CSFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  const child = isValidElement(children) ? (children as ReactElement<ControlProps>) : undefined;
  const isRequired = required ?? Boolean(child?.props.required || child?.props["aria-required"]);
  const control = child
    ? (() => {
        const describedBy = [child.props["aria-describedby"], errorId, hintId].filter(Boolean).join(" ") || undefined;
        return cloneElement(child, {
          id,
          "aria-describedby": describedBy,
          "aria-invalid": error ? true : child.props["aria-invalid"],
          required: undefined,
          "aria-required": isRequired || undefined,
        });
      })()
    : children;

  const labelContent = (
    <>
      {label}
      {isRequired && (
        <span className="ms-1 text-danger" aria-hidden="true">
          *
        </span>
      )}
    </>
  );
  const messages = (
    <>
      {error && (
        <p id={errorId} className="cs-field-error flex items-start gap-1.5 text-body-sm text-danger">
          <CSErrorIcon size={16} className="mt-0.5" />
          <span>{error}</span>
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-body-sm text-fg-muted">
          {hint}
        </p>
      )}
    </>
  );

  if (layout === "inline") {
    return (
      <Stack gap="xs" className={className}>
        <Group wrap="nowrap" align="start" gap="sm">
          <span className="flex h-6 items-center">{control}</span>
          <label htmlFor={id} className="text-body text-fg">
            {labelContent}
          </label>
        </Group>
        {(hint || error) && <div className="grid gap-1 ps-8">{messages}</div>}
      </Stack>
    );
  }

  return (
    <Stack gap="xs" className={cn(className)}>
      <label htmlFor={id} className="text-label text-fg">
        {labelContent}
      </label>
      {control}
      {messages}
    </Stack>
  );
}
