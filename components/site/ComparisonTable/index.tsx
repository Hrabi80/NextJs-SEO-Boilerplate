import { cn } from "@/lib/cn";

export type CSComparisonRow = {
  /** Row heading, e.g. the criterion being compared. */
  label: string;
  /** One value per compared option, in the same order as `columns` (after the first). */
  values: string[];
  /** Subtly tints the row, e.g. the option the page is about. Never the only way to convey meaning. */
  highlighted?: boolean;
};
export type CSComparisonTableProps = {
  /** Accessible table name; visually hidden because the surrounding section already titles it. */
  caption: string;
  /** Header labels: the criterion column first, then one label per option. */
  columns: string[];
  rows: CSComparisonRow[];
  /** Widens the minimum table width for tables with many columns; narrow screens scroll. */
  wide?: boolean;
  className?: string;
};

/** Semantic comparison table that scrolls horizontally on narrow screens. */
export function CSComparisonTable({
  caption,
  columns,
  rows,
  wide = false,
  className,
}: CSComparisonTableProps) {
  return (
    // Focusable, named region so keyboard users can scroll the table when it overflows.
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={cn("overflow-x-auto rounded-xs focus-visible:shadow-focus", className)}
    >
      <table className={cn("w-full border-collapse text-start", wide ? "min-w-4xl" : "min-w-xl")}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-4 text-start text-label-lg text-fg">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.label}
              className={cn("border-b border-line", row.highlighted && "bg-brand-subtle")}
            >
              <th scope="row" className="px-4 py-4 text-start align-top text-label-lg text-fg">
                {row.label}
              </th>
              {row.values.map((value, index) => (
                <td
                  key={`${row.label}-${index}`}
                  className={cn(
                    "px-4 py-4 align-top text-body-sm",
                    // `text-fg` is the documented readable pairing on `bg-brand-subtle`.
                    row.highlighted ? "text-fg" : "text-fg-muted",
                  )}
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
