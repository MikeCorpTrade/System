import { useId, type HTMLAttributes, type Ref } from "react";
import { cx } from "./cx.ts";
import { isMissing } from "./missing.ts";
import type { Tone } from "./tone.ts";

export interface ProgressProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Share done, from 0 to 100. Out of range is clamped; null or not finite means no data. */
  value: number | null;
  /** What progresses. Always announced, even when hidden. */
  label: string;
  /** The value in words, such as "240 / 400 points". Shown, and announced instead of a percentage. */
  valueText?: string;
  /** Shown instead of `valueText` when there is no value. */
  empty?: string;
  /** Hides the line of text above the bar. The text of a missing value stays visible. */
  hideLabel?: boolean;
  /** Default: `info`. */
  tone?: Tone;
  /** Thickness: 2, 4 or 8 px. Default: `md`. */
  size?: "sm" | "md" | "lg";
  ref?: Ref<HTMLDivElement>;
}

/** A flat bar. Without a value the bar stays empty and the text says so, rather than 0. */
export function Progress({
  value,
  label,
  valueText,
  empty = "No data",
  hideLabel = false,
  tone = "info",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  const id = useId();
  const missing = value === null || isMissing(value);
  const share = missing ? 0 : Math.min(100, Math.max(0, value));
  const text = missing ? empty : valueText;
  return (
    <div {...props} className={cx("sys-progress", `sys-tone-${tone}`, className)}>
      {(!hideLabel || missing) && (
        <div className="sys-progress-text">
          {!hideLabel && (
            <span id={id} className="sys-label">
              {label}
            </span>
          )}
          {text && <span className="sys-progress-value">{text}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : id}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={missing ? undefined : share}
        aria-valuetext={text}
        className={cx("sys-progress-bar", `sys-progress-${size}`)}
      >
        {/* The width is an SVG attribute, so the bar needs no style attribute. */}
        <svg aria-hidden="true" focusable="false">
          <rect width={`${share}%`} height="100%" />
        </svg>
      </div>
    </div>
  );
}
