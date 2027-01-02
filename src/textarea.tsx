import type { Ref, TextareaHTMLAttributes } from "react";
import { useFieldLinks, usePlaceholder } from "./control.ts";
import { cx } from "./cx.ts";

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  ref?: Ref<HTMLTextAreaElement>;
}

/** A native text area, which the user can make taller. `rows` sets its first height. */
export function Textarea({ placeholder, className, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      {...useFieldLinks(props)}
      placeholder={usePlaceholder(placeholder)}
      className={cx("sys-control sys-textarea sys-tone-info", className)}
    />
  );
}
