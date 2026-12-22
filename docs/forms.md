# Forms

A lightweight form foundation: native HTML controls with our own validation and messages only. The browser never validates or shows its own bubbles: forms use `noValidate`, and `CSField` sets `aria-required` instead of `required`. There is no form library, no schema library and no form engine. Forms submit to Server Actions with React's `useActionState`.

## Components

All exported from `@/components/ui`. Controls accept every native attribute (`name`, `type`, `autoComplete`, `disabled`, `defaultValue`, `dir`…) and forward refs.

| Component | Role |
| --- | --- |
| `CSField` | Label, optional hint, required indicator and error for **exactly one** child control. Sets the control's `id`, `aria-describedby` (error, hint, plus any ids it already had), `aria-invalid` and `aria-required` (never native `required`). Errors appear under the control, before the hint, in soft red with an icon. `layout="inline"` puts a checkbox before its label. Server component. |
| `CSInput`, `CSTextarea`, `CSSelect` | Styled native controls with focus, invalid (`aria-invalid`), disabled and placeholder states. `error` marks a control invalid when used without `CSField`. |
| `CSCheckbox` | Native checkbox; use inside `<CSField layout="inline">`. |
| `CSSubmitButton` | Client component. Uses `useFormStatus` to show `CSButton`'s loading state, set `aria-busy`, disable double submission and optionally swap to a `pendingLabel`. |
| `CSHoneypot` | Hidden anti-spam field: off-screen, `aria-hidden`, `tabIndex={-1}`, no autofill. |
| `useFocusFirstInvalid` | Client hook: after a Server Action returns errors, focuses the first `aria-invalid` control. |

The required indicator follows the control's native `required` (or `CSField`'s `required`). Comments or extra elements inside `CSField` stop the wiring; keep one child.

```tsx
<CSField id="email" label={t("email")} hint={t("emailHint")} error={errorMessage}>
  <CSInput name="email" type="email" required maxLength={254} autoComplete="email" dir="ltr" />
</CSField>

<CSField id="terms" label={t("terms")} layout="inline" error={termsError}>
  <CSCheckbox name="terms" required />
</CSField>
```

## Validation model

The server validates each submitted form and returns field error codes:

1. The visitor submits the form. The Server Action calls `services/submission.ts`, which reads `FormData` and validates it with `validateContact` from `contact.validation.ts`.
2. On invalid input, the action returns field error **codes** (`required`, `tooShort`, `tooLong`, `invalid`). The page prepares the translations on the server (`getContactFieldErrorMessages(t, locale)` in `features/contact/contact.page.tsx`, namespace `Forms`) and passes plain strings to the form. Numbers keep Western digits in Arabic.
3. The form displays the returned errors inline and focuses the first invalid field. It uses `noValidate` so browser-native validation does not preempt the Server Action.

`required` on `CSField` drives the asterisk and `aria-required`; `type="email"` only selects the mobile keyboard.

## Server Action integration

For forms using React's `useActionState`, follow the contact feature's `action/` directory. The `"use server"` entry point lives in `action/contact.actions.ts`. The result type and initial state live in `action/contact.state.ts`, which the client can import.

```tsx
"use client";
import { submitContactForm } from "@/features/contact/action/contact.actions";
import { initialContactFormState } from "@/features/contact/action/contact.state";

const [state, formAction] = useActionState(submitContactForm, initialContactFormState);
const formRef = useRef<HTMLFormElement>(null);
useFocusFirstInvalid(formRef, state);
const values = "values" in state ? state.values : undefined;
const error = (field: ContactField) => {
  const code = state.status === "invalid" ? state.errors[field] : undefined;
  return code ? errorMessages[field][code] : undefined;
};

<form ref={formRef} action={formAction} noValidate>
  <input type="hidden" name="locale" value={locale} />
  <CSHoneypot name={HONEYPOT_FIELD} />
  <CSField id="contact-name" label={labels.name} required error={error("name")}>
    <CSInput name="name" autoComplete="name" defaultValue={values?.name} />
  </CSField>
  …
  <CSSubmitButton pendingLabel={labels.submitting}>{labels.submit}</CSSubmitButton>
</form>
```

- **Preserved values:** React resets uncontrolled fields after an action; passing the returned `values` as `defaultValue` restores what the visitor typed.
- **Pending state:** `CSSubmitButton` must be inside the `<form>`.
- **Honeypot:** keep `CSHoneypot name={HONEYPOT_FIELD}`; `submitContactForm` silently accepts and drops submissions that fill it.
- **Ids:** prefix field ids when a page renders more than one form.

The production integration is `CSContactForm` (`components/site/ContactForm`). It adds placeholders, a server-rendered privacy notice and toasts for the overall outcome. The `invalid`, `rateLimited`, and `error` states return `values` to preserve the visitor's input. See the [contact page architecture](backend-architecture.md#contact-page).

The design-system page (`/design-system`) has a working reference in `components/site/design-system/form-preview.tsx`, in English and Arabic. Its validation-only action calls the same `readContactForm` and `validateContact` helpers.

## Translations

- `i18n/translations/forms/`: generic messages (`errors.required`, `errors.tooShort`, `errors.tooLong`, `errors.invalid`, `errors.invalidEmail`) and `submitting`. `tooShort` and `tooLong` take `count` (plural selection) and a pre-formatted `min`/`max`.
- `i18n/translations/contact-form/`: contact field labels and hints for the contact page.

In right-to-left text, wrap Latin examples such as email addresses in Unicode isolates (`⁦…⁩`) so punctuation stays in place.

## Tests

```bash
pnpm test:unit    # contact validation, form parsing, notification HTML and text, env readers
pnpm test:forms   # on /design-system: wiring, states, server-only validation, server errors, pending, honeypot, RTL, axe
```

## Limitations

- The form announces field errors by moving focus to the first invalid field. Toasts report success, rate limits, and submission errors.
- `text-danger` meets contrast on light surfaces (5.4:1 on white); check it before placing forms on dark sections.
