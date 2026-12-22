/*
 * Minimal toast store: a module-level list plus subscribers, read by `CSToaster` through
 * `useSyncExternalStore`. Callers only push and dismiss, so they never re-render when toasts
 * change. Toasts are created from client-side events only; the server always renders none.
 * The store knows nothing about translations: callers pass already-localized text.
 */

import { ToastOptions, ToastRecord, ToastVariant } from "./toast.types";



/** Errors stay until dismissed: they usually need reading or action. */
export const defaultToastDurations: Record<ToastVariant, number> = {
  success: 5000,
  info: 5000,
  warning: 7000,
  error: Infinity,
};

/** At most this many toasts are active; older ones are dismissed first. */
export const MAX_VISIBLE_TOASTS = 3;
const MAX_EXITING_TOASTS = 3;

type Listener = () => void;

const EMPTY: readonly ToastRecord[] = [];
let toasts = EMPTY;
let nextId = 1;
const listeners = new Set<Listener>();

function setToasts(next: readonly ToastRecord[]) {
  toasts = next.length ? next : EMPTY;
  for (const listener of listeners) listener();
}

function startExit(id: number) {
  const exiting = toasts.filter((toast) => toast.leaving);
  // Keep the new exit and drop the oldest already-exiting toast when the buffer is full.
  const pruneId = exiting.length >= MAX_EXITING_TOASTS ? exiting[0].id : undefined;
  return toasts.filter((toast) => toast.id !== pruneId).map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast));
}

export const toastStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => toasts,
  getServerSnapshot: () => EMPTY,

  add(variant: ToastVariant, { title, description, duration }: ToastOptions): number {
    const id = nextId++;
    const record: ToastRecord = {
      id,
      variant,
      title,
      description,
      duration: duration ?? defaultToastDurations[variant],
      leaving: false,
    };
    const active = toasts.filter((toast) => !toast.leaving);
    const next = active.length >= MAX_VISIBLE_TOASTS ? startExit(active[0].id) : toasts;
    setToasts([...next, record]);
    return id;
  },

  /** Start the exit animation. Unknown or already leaving ids are ignored. */
  dismiss(id: number) {
    if (!toasts.some((toast) => toast.id === id && !toast.leaving)) return;
    setToasts(startExit(id));
  },

  /** Remove after the exit animation. */
  remove(id: number) {
    if (toasts.some((toast) => toast.id === id)) setToasts(toasts.filter((toast) => toast.id !== id));
  },

  /** Test helper: drop every toast immediately. */
  clear() {
    if (toasts.length) setToasts(EMPTY);
  },
};

/** Public API. Stable object: safe to call from any client component or event handler. */
export const toast = {
  success: (options: ToastOptions) => toastStore.add("success", options),
  error: (options: ToastOptions) => toastStore.add("error", options),
  warning: (options: ToastOptions) => toastStore.add("warning", options),
  info: (options: ToastOptions) => toastStore.add("info", options),
  dismiss: (id: number) => toastStore.dismiss(id),
};

export type ToastApi = typeof toast;

/** Stable toast API for client components; keep its renderer independently chunkable. */
export function useToast(): ToastApi {
  return toast;
}
