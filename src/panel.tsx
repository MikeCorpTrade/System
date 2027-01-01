import type { HTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";
import { Frame } from "./frame.tsx";
import type { Tone } from "./tone.ts";

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "dangerouslySetInnerHTML"> {
  /**
   * `active` tints the content; `muted` greys the border and softens the text. Say the state in the
   * content too: colour alone is not enough. Default: `none`.
   */
  emphasis?: "none" | "active" | "muted";
  /** Colour of the border, and of the tint of an active panel. Default: `info`. */
  tone?: Tone;
  /** 12, 20 or 28 px. Default: `md`. */
  padding?: "sm" | "md" | "lg";
  /** Element rendered around the content. Default: `div`. */
  as?: "div" | "section" | "article" | "aside";
  ref?: Ref<HTMLElement>;
}

/** An everyday block, with the border of a `corners` frame and shorter corners. */
export function Panel({ emphasis = "none", padding = "md", className, ...props }: PanelProps) {
  return (
    <Frame
      {...props}
      fill={emphasis === "active"}
      className={cx(
        "sys-panel",
        `sys-pad-${padding}`,
        emphasis !== "none" && `sys-panel-${emphasis}`,
        className,
      )}
    />
  );
}
