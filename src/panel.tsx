import type { ElementType, HTMLAttributes, Ref } from "react";
import { cx } from "./cx.ts";
import type { Tone } from "./tone.ts";

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "dangerouslySetInnerHTML"> {
  /**
   * `active` colours the line and tints the content; `muted` softens the text. Say the state in the
   * content too: colour alone is not enough. Default: `none`.
   */
  emphasis?: "none" | "active" | "muted";
  /** Colour of an active panel. Default: `info`. */
  tone?: Tone;
  /** 12, 20 or 28 px. Default: `md`. */
  padding?: "sm" | "md" | "lg";
  /** Element rendered around the content. Default: `div`. */
  as?: "div" | "section" | "article" | "aside";
  ref?: Ref<HTMLElement>;
}

/** A plain block with a thin line, for everything that does not deserve a `Frame`. */
export function Panel({
  emphasis = "none",
  tone = "info",
  padding = "md",
  as = "div",
  className,
  ...props
}: PanelProps) {
  // A ref is invariant: without this, each tag would ask for its own element type.
  const Element = as as ElementType;
  return (
    <Element
      {...props}
      className={cx(
        "sys-panel",
        `sys-pad-${padding}`,
        `sys-tone-${tone}`,
        emphasis !== "none" && `sys-panel-${emphasis}`,
        className,
      )}
    />
  );
}
