import type { HTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";

export type BackgroundVariant = "none" | "grid" | "lines";

export interface BackgroundProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "dangerouslySetInnerHTML"
> {
  /** Static pattern painted behind the content. Default: `grid`. */
  variant?: BackgroundVariant;
  ref?: Ref<HTMLDivElement>;
}

/** Static decorative pattern behind a page or a section. Pure CSS, no extra element. */
export function Background({ variant = "grid", className, ...props }: BackgroundProps) {
  return (
    <div {...props} className={cx("sys-background", `sys-background-${variant}`, className)} />
  );
}
