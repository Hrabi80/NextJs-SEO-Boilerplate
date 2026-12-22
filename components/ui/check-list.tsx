import { Group, Stack } from "@/components/ui/layout";
import { cn } from "@/lib/cn";
import { CSCheck } from "./icons";

export type CSCheckListProps = {
  /** One line of text per item. */
  items: string[];
  /** `sm` for dense lists inside cards and columns; `md` for standalone lists. */
  size?: "sm" | "md";
  className?: string;
};

/** Bulleted list where each item is preceded by a blue check mark. */
export function CSCheckList({ items, size = "sm", className }: CSCheckListProps) {
  return (
    <Stack
      component="ul"
      gap="xs"
      className={cn("text-fg-muted", size === "sm" ? "text-body-sm" : "text-body", className)}
    >
      {items.map((item) => (
        <Group key={item} component="li" wrap="nowrap" align="flex-start" gap="xs">
          <CSCheck size={14} className="mt-1 text-link" />
          <span>{item}</span>
        </Group>
      ))}
    </Stack>
  );
}
