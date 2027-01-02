import type { InputHTMLAttributes, Ref } from "react";
import { useFieldLinks, usePlaceholder } from "./control.ts";
import { cx } from "./cx.ts";

/** The types that are a box to type in. */
export type InputType =
  | "text"
  | "search"
  | "email"
  | "url"
  | "tel"
  | "password"
  | "number"
  | "date"
  | "time"
  | "datetime-local"
  | "month"
  | "week";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "dangerouslySetInnerHTML" | "type"
> {
  /** Not for a checkbox, a radio button, a file or a range. Default: `text`. */
  type?: InputType | undefined;
  ref?: Ref<HTMLInputElement>;
}

/** A native input for one line of text, a number or a date. Outside a `Field`, give it a name. */
export function Input({ type = "text", placeholder, className, ...props }: InputProps) {
  return (
    <input
      {...props}
      {...useFieldLinks(props)}
      placeholder={usePlaceholder(placeholder)}
      type={type}
      className={cx("sys-control sys-tone-info", className)}
    />
  );
}
