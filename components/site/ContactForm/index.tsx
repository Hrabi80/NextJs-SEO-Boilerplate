"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { CSField, CSHoneypot, CSInput, CSSubmitButton, CSText, CSTextarea } from "@/components/ui";
import { useFocusFirstInvalid } from "@/hooks";
import { Stack } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";
import type { ContactField } from "@/features/contact/contact.types";
import { submitContactForm } from "@/features/contact/action/contact.actions";
import { initialContactFormState } from "@/features/contact/action/contact.state";
import type { ContactFieldErrorMessages } from "@/features/contact/contact.page";
import type { Locale } from "@/lib/locales";
import { HONEYPOT_FIELD } from "@/utils/honeypot";

type Message = { title: string; description?: string };

export type CSContactFormProps = {
  locale: Locale;
  labels: Record<ContactField, string> & {
    companyHint: string;
    messageHint: string;
    submit: string;
    submitting: string;
  };
  placeholders: Record<ContactField, string>;
  errorMessages: ContactFieldErrorMessages;
  toasts: { success: Message; rateLimited: Message; error: Message };
  /** Server-rendered privacy notice, including its link. */
  privacyNotice: ReactNode;
};

/**
 * Contact form client island. The server validates submissions and returns localized field errors
 * for inline display. Values survive failures; the form resets after success.
 */
export function CSContactForm({ locale, labels, placeholders, errorMessages, toasts, privacyNotice }: CSContactFormProps) {
  const [state, formAction] = useActionState(submitContactForm, initialContactFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const toast = useToast();
  useFocusFirstInvalid(formRef, state);

  /* Exactly one toast per response: `state` is a new object for every submission. */
  const handledState = useRef(state);
  useEffect(() => {
    if (state === handledState.current) return;
    handledState.current = state;
    if (state.status === "success") toast.success(toasts.success);
    if (state.status === "rateLimited") toast.warning(toasts.rateLimited);
    if (state.status === "error") toast.error(toasts.error);
  }, [state, toast, toasts]);

  /* After a failure React resets the form; `defaultValue` puts the visitor's input back. */
  const values = "values" in state ? state.values : undefined;
  const error = (field: ContactField) => {
    const code = state.status === "invalid" ? state.errors[field] : undefined;
    return code ? errorMessages[field][code] : undefined;
  };

  return (
    <form ref={formRef} action={formAction} noValidate>
      <Stack gap="md">
        <input type="hidden" name="locale" value={locale} />
        <CSHoneypot name={HONEYPOT_FIELD} />
        <CSField id="contact-name" label={labels.name} required error={error("name")}>
          <CSInput name="name" autoComplete="name" placeholder={placeholders.name} defaultValue={values?.name} />
        </CSField>
        {/* Email addresses always read LTR, also on RTL pages; `type="email"` only picks the keyboard. */}
        <CSField id="contact-email" label={labels.email} required error={error("email")}>
          <CSInput name="email" type="email" autoComplete="email" dir="ltr" placeholder={placeholders.email} defaultValue={values?.email} />
        </CSField>
        <CSField id="contact-company" label={labels.company} hint={labels.companyHint} error={error("company")}>
          <CSInput name="company" autoComplete="organization" placeholder={placeholders.company} defaultValue={values?.company} />
        </CSField>
        <CSField id="contact-message" label={labels.message} hint={labels.messageHint} required error={error("message")}>
          <CSTextarea name="message" rows={6} placeholder={placeholders.message} defaultValue={values?.message} />
        </CSField>
        <CSText size="body-sm" tone="muted">
          {privacyNotice}
        </CSText>
        <div>
          <CSSubmitButton pendingLabel={labels.submitting}>{labels.submit}</CSSubmitButton>
        </div>
      </Stack>
    </form>
  );
}
