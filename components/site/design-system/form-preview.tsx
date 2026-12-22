"use client";

import { useActionState, useRef } from "react";
import { CSField, CSHoneypot, CSInput, CSSubmitButton, CSTextarea } from "@/components/ui";
import { useFocusFirstInvalid } from "@/hooks";
import { Stack } from "@/components/ui/layout";
import type { ContactField } from "@/features/contact/contact.types";
import type { ContactFieldErrorMessages } from "@/features/contact/contact.page";
import type { Locale } from "@/lib/locales";
import { previewContactValidation } from "./form-preview.action";
import { initialContactFormState } from "@/features/contact/action/contact.state";
import { HONEYPOT_FIELD } from "@/utils/honeypot";

type FormPreviewProps = {
  locale: Locale;
  /** Prefix keeping ids unique when several previews share a page. */
  idPrefix: string;
  labels: Record<ContactField, string> & { companyHint: string; messageHint: string; submit: string; submitting: string };
  errorMessages: ContactFieldErrorMessages;
  successMessage: string;
};

/**
 * Design-system reference of the form pattern: server-side validation only (`noValidate`),
 * translated inline errors, preserved values, pending state, honeypot.
 * Validation only; see `form-preview.action.ts`.
 */
export function FormPreview({ locale, idPrefix, labels, errorMessages, successMessage }: FormPreviewProps) {
  const [state, formAction] = useActionState(previewContactValidation, initialContactFormState);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstInvalid(formRef, state);

  const values = "values" in state ? state.values : undefined;
  const error = (field: ContactField) => {
    const code = state.status === "invalid" ? state.errors[field] : undefined;
    return code ? errorMessages[field][code] : undefined;
  };
  const id = (field: ContactField) => `${idPrefix}-${field}`;

  return (
    <form ref={formRef} action={formAction} noValidate data-testid={`${idPrefix}-form`}>
      <Stack gap="md">
        <input type="hidden" name="locale" value={locale} />
        <CSHoneypot name={HONEYPOT_FIELD} />
        <CSField id={id("name")} label={labels.name} required error={error("name")}>
          <CSInput name="name" autoComplete="name" defaultValue={values?.name} />
        </CSField>
        {/* Email addresses always read LTR, also on RTL pages. */}
        <CSField id={id("email")} label={labels.email} required error={error("email")}>
          <CSInput name="email" type="email" autoComplete="email" dir="ltr" defaultValue={values?.email} />
        </CSField>
        <CSField id={id("company")} label={labels.company} hint={labels.companyHint} error={error("company")}>
          <CSInput name="company" autoComplete="organization" defaultValue={values?.company} />
        </CSField>
        <CSField id={id("message")} label={labels.message} hint={labels.messageHint} required error={error("message")}>
          <CSTextarea name="message" rows={5} defaultValue={values?.message} />
        </CSField>
        <div>
          <CSSubmitButton pendingLabel={labels.submitting}>{labels.submit}</CSSubmitButton>
        </div>
        {state.status === "success" && (
          <p role="status" className="text-body-sm text-fg">
            {successMessage}
          </p>
        )}
      </Stack>
    </form>
  );
}
