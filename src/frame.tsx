// The three shapes are adapted from Arwes (createFrameCornersSettings, createFrameOctagonSettings
// and createFrameLinesSettings in @arwes/frames 1.0.0-next.25020502, https://github.com/arwes/arwes).
// Copyright (c) 2014 - 2024 Romel Perez (romelperez.dev). MIT licence: THIRD_PARTY_NOTICES.md.
// The corners shape, the fill and the entrance follow the Frame of arwes 1.0.0-alpha.5, by the same
// author (MIT).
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
  /** Puts the content on a tint of the border colour. */
  fill?: boolean;
  /**
   * Draws the frame once when it mounts; the still frame is always complete. `page` is for a whole
   * page: after a pause the frame comes first, then its child elements fade in. `unroll` is for a
   * dialog: a line grows from the centre, then opens up and down like a scroll.
   */
  animate?: boolean | "page" | "unroll";
  /** Element rendered around the content. Default: `div`. */
  as?: "div" | "section" | "article" | "aside";
  ref?: Ref<HTMLElement>;
}

/** Decorative border around a key block. It carries no meaning and never catches the pointer. */
export function Frame({
  variant = "corners",
  tone = "info",
  fill = false,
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
      className={cx(
        "sys-frame",
        `sys-tone-${tone}`,
        animate && (animate === "unroll" ? "sys-frame-unroll" : "sys-frame-animate"),
        animate === "page" && "sys-frame-page",
        className,
      )}
    >
      <span aria-hidden="true" className="sys-frame-art">
        {fill && <i className={cx("sys-frame-fill", `sys-frame-fill-${variant}`)} />}
        {ART[variant]}
      </span>
      {children}
    </Element>
  );
}

/** Two lines from the corner (x, y). `pathLength` makes the entrance independent of the real length. */
function Corner({ at, x, y }: { at: string; x: "0" | "100%"; y: "0" | "100%" }) {
  return (
    <svg className={cx("sys-frame-corner", at)} focusable="false">
      <line x1={x} y1={y} x2={x === "0" ? "100%" : "0"} y2={y} pathLength={1} />
      <line x1={x} y1={y} x2={x} y2={y === "0" ? "100%" : "0"} pathLength={1} />
    </svg>
  );
}

/** Oblique line of a cut corner, half a unit inside the box so that it is not clipped. */
function Cut({ at, d }: { at: string; d: string }) {
  return (
    <svg className={cx("sys-frame-corner sys-frame-cut", at)} viewBox="0 0 12 12" focusable="false">
      <path d={d} />
    </svg>
  );
}

const ART: Record<FrameVariant, ReactNode> = {
  corners: (
    <>
      <i className="sys-frame-outline sys-at-t" />
      <i className="sys-frame-outline sys-at-r" />
      <i className="sys-frame-outline sys-at-b" />
      <i className="sys-frame-outline sys-at-l" />
      <Corner at="sys-at-tl" x="0" y="0" />
      <Corner at="sys-at-tr" x="100%" y="0" />
      <Corner at="sys-at-br" x="100%" y="100%" />
      <Corner at="sys-at-bl" x="0" y="100%" />
    </>
  ),
  octagon: (
    <>
      <Cut at="sys-at-tl" d="M.5 12 12 .5" />
      <Cut at="sys-at-tr" d="M0 .5 11.5 12" />
      <Cut at="sys-at-br" d="M11.5 0 0 11.5" />
      <Cut at="sys-at-bl" d="M12 11.5.5 0" />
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
