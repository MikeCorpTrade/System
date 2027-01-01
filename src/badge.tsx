import type { HTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";
import type { Tone } from "./tone.ts";

export interface BadgeProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "dangerouslySetInnerHTML"
> {
  /** Default: `info`. The text carries the meaning, not the colour. */
  tone?: Tone;
  ref?: Ref<HTMLSpanElement>;
}

/** A short word, such as a status or a category. */
export function Badge({ tone = "info", className, ...props }: BadgeProps) {
  return <span {...props} className={cx("sys-badge", `sys-tone-${tone}`, className)} />;
}
