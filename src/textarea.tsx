import type { Ref, TextareaHTMLAttributes } from "react";
import { useFieldLinks } from "./control.ts";
import { cx } from "./cx.ts";

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  ref?: Ref<HTMLTextAreaElement>;
}

/** A native text area, which the user can make taller. `rows` sets its first height. */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      {...useFieldLinks(props)}
      className={cx("sys-control sys-textarea sys-tone-info", className)}
    />
  );
}
