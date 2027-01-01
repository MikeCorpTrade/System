import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cx } from "./cx.ts";

export interface TableColumn<Row> {
  key: string;
  header: ReactNode;
  /** Content of the cell, already formatted by the application. */
  cell: (row: Row) => ReactNode;
  /** Aligns figures to the right. */
  numeric?: boolean;
}

export interface TableProps<Row> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Name of the table, shown above it. */
  caption: ReactNode;
  /** The first column names each row. */
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  /** Unique and stable among `rows`. */
  rowKey: (row: Row) => string | number;
  /** Shown when there are no rows. */
  empty: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** A real table. When it is too wide, it scrolls on its own, also with the keyboard. */
export function Table<Row>({
  caption,
  columns,
  rows,
  rowKey,
  empty,
  className,
  ...props
}: TableProps<Row>) {
  const id = useId();
  return (
    <div
      {...props}
      role="region"
      aria-labelledby={id}
      tabIndex={0}
      className={cx("sys-table-area sys-tone-info", className)}
    >
      <table className="sys-table">
        <caption id={id}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={cx(column.numeric && "sys-numeric")}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column, index) => {
                const Cell = index === 0 ? "th" : "td";
                return (
                  <Cell
                    key={column.key}
                    scope={index === 0 ? "row" : undefined}
                    className={cx(column.numeric && "sys-numeric")}
                  >
                    {column.cell(row)}
                  </Cell>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="sys-table-empty">
                <span>{empty}</span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
