import type { Ref, SelectHTMLAttributes } from "react";
import { useFieldLinks } from "./control.ts";
import { cx } from "./cx.ts";

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "dangerouslySetInnerHTML" | "multiple" | "size"
> {
  ref?: Ref<HTMLSelectElement>;
}

/** A native list of `option` elements, for one choice. Attributes, class and ref go to the select. */
export function Select({ className, ...props }: SelectProps) {
  return (
    <span className="sys-select">
      <select
        {...props}
        {...useFieldLinks(props)}
        className={cx("sys-control sys-tone-info", className)}
      />
      <svg aria-hidden="true" focusable="false" viewBox="0 0 12 8" className="sys-select-arrow">
        <path d="M1 1.5 6 6.5 11 1.5" />
      </svg>
    </span>
  );
}
