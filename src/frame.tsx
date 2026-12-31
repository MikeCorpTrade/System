// The three shapes are adapted from Arwes (createFrameCornersSettings, createFrameOctagonSettings
// and createFrameLinesSettings in @arwes/frames 1.0.0-next.25020502, https://github.com/arwes/arwes).
// Copyright (c) 2014 - 2024 Romel Perez (romelperez.dev). MIT licence: THIRD_PARTY_NOTICES.md.
// Redrawn as declarative SVG and CSS: no measurement, no effect, no eval, no HTML string.
import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "./cx.ts";
import type { Tone } from "./tone.ts";

export type FrameVariant = "corners" | "octagon" | "lines";

export interface FrameProps extends Omit<HTMLAttributes<HTMLElement>, "dangerouslySetInnerHTML"> {
  /** Shape of the border. Default: `corners`. */
  variant?: FrameVariant;
  /** Colour of the border only; the content keeps its own colours. Default: `info`. */
  tone?: Tone;
  /** Draws the border once when the frame mounts. The still border is always complete. */
  animate?: boolean;
  /** Element rendered around the content. Default: `div`. */
  as?: "div" | "section" | "article" | "aside";
  ref?: Ref<HTMLElement>;
}

/** Decorative border around a key block. It carries no meaning and never catches the pointer. */
export function Frame({
  variant = "corners",
  tone = "info",
  animate = false,
  as = "div",
  className,
  children,
  ...props
}: FrameProps) {
  // A ref is invariant: without this, each tag would ask for its own element type.
  const Element = as as ElementType;
  return (
    <Element
      {...props}
      className={cx("sys-frame", `sys-tone-${tone}`, animate && "sys-frame-animate", className)}
    >
      <span aria-hidden="true" className="sys-frame-art">
        {ART[variant]}
      </span>
      {children}
    </Element>
  );
}

/** A line of the drawing. `pathLength` makes the entrance independent of the real length. */
function Corner({ at, box, d }: { at: string; box: number; d: string }) {
  return (
    <svg className={cx("sys-frame-corner", at)} viewBox={`0 0 ${box} ${box}`} focusable="false">
      <path d={d} pathLength={1} />
    </svg>
  );
}

const ART: Record<FrameVariant, ReactNode> = {
  // Half a unit inside the box, so that the 1 unit stroke is not clipped.
  corners: (
    <>
      <Corner at="sys-at-tl" box={16} d="M.5 16V.5H16" />
      <Corner at="sys-at-tr" box={16} d="M0 .5H15.5V16" />
      <Corner at="sys-at-br" box={16} d="M15.5 0V15.5H0" />
      <Corner at="sys-at-bl" box={16} d="M16 15.5H.5V0" />
    </>
  ),
  octagon: (
    <>
      <Corner at="sys-at-tl sys-frame-cut" box={12} d="M.5 12 12 .5" />
      <Corner at="sys-at-tr sys-frame-cut" box={12} d="M0 .5 11.5 12" />
      <Corner at="sys-at-br sys-frame-cut" box={12} d="M11.5 0 0 11.5" />
      <Corner at="sys-at-bl sys-frame-cut" box={12} d="M12 11.5.5 0" />
      <i className="sys-frame-edge sys-at-t" />
      <i className="sys-frame-edge sys-at-r" />
      <i className="sys-frame-edge sys-at-b" />
      <i className="sys-frame-edge sys-at-l" />
    </>
  ),
  lines: (
    <>
      <i className="sys-frame-line sys-at-t" />
      <i className="sys-frame-line sys-at-b" />
      <i className="sys-frame-mark sys-at-tl" />
      <i className="sys-frame-mark sys-at-tr" />
      <i className="sys-frame-mark sys-at-br" />
      <i className="sys-frame-mark sys-at-bl" />
    </>
  ),
};
