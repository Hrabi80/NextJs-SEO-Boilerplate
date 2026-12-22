"use client";

import { useFormStatus } from "react-dom";
import { CSButton, type CSButtonProps } from "../button";

export type CSSubmitButtonProps = Omit<CSButtonProps, "type" | "href" | "loading"> & {
  /** Optional label while the form's action is running, e.g. "Sending…". */
  pendingLabel?: string;
};

/**
 * Submit button that reflects its parent `<form action>` state through `useFormStatus`:
 * shows the loading indicator, sets `aria-busy` and prevents double submission while a
 * Server Action is pending. Must be rendered inside the `<form>`.
 */
export function CSSubmitButton({ children, pendingLabel, disabled, ...props }: CSSubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <CSButton {...props} type="submit" loading={pending} disabled={disabled}>
      {pending && pendingLabel ? pendingLabel : children}
    </CSButton>
  );
}
