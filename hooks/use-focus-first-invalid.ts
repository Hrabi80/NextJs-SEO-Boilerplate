"use client";

import { useEffect, type RefObject } from "react";

/**
 * After a Server Action returns validation errors, move focus to the first invalid control
 * so keyboard and screen reader users land on the error. `result` should change identity on
 * every response (the `useActionState` state works).
 * 
 * HOW TO USE ? 
 * ```ts
 * const [state, formAction] = useActionState(submitContactForm, initialContactFormState);
 * const formRef = useRef<HTMLFormElement>(null);
 * useFocusFirstInvalid(formRef, state);
 * ```
 * ``` TSX
 * <form ref={formRef} action={formAction} noValidate>
 *   <CSInput name="email" aria-invalid={!!error("email") } />
 *   <CSInput name="name" aria-invalid={!!error("name") } />
 *   <CSInput name="message" aria-invalid={!!error("message") } />
 * </form>
 * ```
 */
export function useFocusFirstInvalid(form: RefObject<HTMLFormElement | null>, result: unknown) {
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [form, result]);
}
