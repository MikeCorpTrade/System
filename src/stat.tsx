import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "./cx.ts";
import { isMissing } from "./missing.ts";
import type { Tone } from "./tone.ts";

export interface StatProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  label: ReactNode;
  /** Already formatted by the application. */
  value: ReactNode;
  /** Shown when there is no value (null, undefined, empty text, not a finite number). */
  empty?: string;
  note?: ReactNode;
  /** Colour of the value. Default: the text colour. */
  tone?: Tone;
  ref?: Ref<HTMLDivElement>;
}

/** One figure. A missing value is said in words and never becomes 0. */
export function Stat({
  label,
  value,
  empty = "No data",
  note,
  tone,
  className,
  ...props
}: StatProps) {
  const missing = isMissing(value);
  return (
    <div {...props} className={cx("sys-stat", tone && `sys-tone-${tone}`, className)}>
      <div className="sys-label">{label}</div>
      <div className={missing ? "sys-stat-empty" : "sys-stat-value"}>{missing ? empty : value}</div>
      {!isMissing(note) && <div className="sys-stat-note">{note}</div>}
    </div>
  );
}
