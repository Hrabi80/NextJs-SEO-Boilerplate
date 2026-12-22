import { expect, test } from "@playwright/test";
import { defaultToastDurations, MAX_VISIBLE_TOASTS, toast, toastStore } from "@/components/ui/toast/toast-store";

test.beforeEach(() => toastStore.clear());

test("adds toasts with per-variant default durations", () => {
  toast.success({ title: "Saved" });
  toast.error({ title: "Failed", description: "Try again." });
  toast.warning({ title: "Slow" });
  toast.info({ title: "Note", duration: 1200 });
  expect(toastStore.getSnapshot().map(({ variant, duration }) => [variant, duration])).toEqual([
    ["success", defaultToastDurations.success],
    ["error", Infinity],
    ["warning", defaultToastDurations.warning],
    ["info", 1200],
  ]);
  expect(toastStore.getSnapshot()[1]).toMatchObject({ title: "Failed", description: "Try again.", leaving: false });
});

test("keeps at most three visible toasts by retiring the oldest", () => {
  const ids = [1, 2, 3, 4, 5].map((n) => toast.info({ title: `Toast ${n}` }));
  const snapshot = toastStore.getSnapshot();
  expect(snapshot.filter((item) => !item.leaving).map((item) => item.id)).toEqual(ids.slice(-MAX_VISIBLE_TOASTS));
  expect(snapshot.filter((item) => item.leaving).map((item) => item.id)).toEqual(ids.slice(0, 2));
});

test("bounds pending exits during bursts and ignores callbacks for pruned toasts", () => {
  const ids = Array.from({ length: 30 }, (_, index) => toast.info({ title: `Toast ${index}` }));
  const snapshot = toastStore.getSnapshot();
  expect(snapshot.filter((item) => !item.leaving).map((item) => item.id)).toEqual(ids.slice(-3));
  expect(snapshot.filter((item) => item.leaving).map((item) => item.id)).toEqual(ids.slice(-6, -3));

  toastStore.remove(ids[0]);
  toast.dismiss(ids[0]);
  expect(toastStore.getSnapshot()).toBe(snapshot);

  ids.slice(-3).forEach(toast.dismiss);
  expect(toastStore.getSnapshot().map((item) => [item.id, item.leaving])).toEqual(
    ids.slice(-3).map((id) => [id, true]),
  );
});

test("dismiss starts the exit, remove deletes it, and repeats are ignored", () => {
  const id = toast.success({ title: "Saved" });
  toast.dismiss(id);
  expect(toastStore.getSnapshot()[0].leaving).toBe(true);
  const afterFirstDismiss = toastStore.getSnapshot();
  toast.dismiss(id);
  expect(toastStore.getSnapshot()).toBe(afterFirstDismiss);
  toastStore.remove(id);
  expect(toastStore.getSnapshot()).toEqual([]);
});

test("notifies subscribers and stops after unsubscribing; the server snapshot is always empty", () => {
  const serverSnapshot = toastStore.getServerSnapshot();
  let calls = 0;
  const unsubscribe = toastStore.subscribe(() => calls++);
  toast.info({ title: "One" });
  unsubscribe();
  toast.info({ title: "Two" });
  expect(calls).toBe(1);
  expect(serverSnapshot).toEqual([]);
  expect(toastStore.getServerSnapshot()).toBe(serverSnapshot);
});
