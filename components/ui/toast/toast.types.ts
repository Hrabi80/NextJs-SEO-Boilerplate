export type ToastVariant = "success" | "error" | "warning" | "info";

export type ToastOptions = {
  /** Short, localized summary. */
  title: string;
  /** Optional localized detail. */
  description?: string;
  /**
   * Milliseconds before automatic dismissal, paused while hovered or focused.
   * `Infinity` keeps the toast until the visitor closes it. Defaults per variant.
   */
  duration?: number;
};

export type ToastRecord = Required<Pick<ToastOptions, "title" | "duration">> &
  Pick<ToastOptions, "description"> & {
    id: number;
    variant: ToastVariant;
    /** Set while the exit animation plays; the toast is removed when it ends. */
    leaving: boolean;
  };