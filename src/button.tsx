import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { cx } from "./cx.ts";
import type { Tone } from "./tone.ts";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonLook {
  /** `primary` is for the one main action of a screen. Default: `outline`. */
  variant?: ButtonVariant | undefined;
  /** Height: 32, 44 or 52 px. Default: `md`. */
  size?: ButtonSize | undefined;
  /** Colour of the button. `danger` keeps its own. Default: `info`. */
  tone?: Tone | undefined;
}

type NativeProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "dangerouslySetInnerHTML">;

export interface ButtonProps extends NativeProps, ButtonLook {
  /** Blocks clicks while an action runs. The label stays visible and the focus stays in place. */
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export interface IconButtonProps extends Omit<ButtonProps, "size" | "aria-label"> {
  /** Accessible name: the icon alone says nothing to a screen reader. */
  label: string;
  /** The icon. */
  children: ReactNode;
}

/** The look of a button, for an element that is not one, such as a router link. */
export function buttonClass({ variant = "outline", size = "md", tone = "info" }: ButtonLook = {}) {
  return cx(
    "sys-button",
    `sys-button-${variant}`,
    `sys-button-${size}`,
    `sys-tone-${variant === "danger" ? "danger" : tone}`,
  );
}

/** A native button. It never submits a form unless `type="submit"` is set. */
export function Button({
  variant,
  size,
  tone,
  loading = false,
  type = "button",
  className,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cx(buttonClass({ variant, size, tone }), className)}
      // Not `disabled`: that would drop the focus and hide the reason from assistive technology.
      {...(loading && { "aria-busy": true, "aria-disabled": true })}
      onClick={loading ? ignore : onClick}
    />
  );
}

/** A 44 px square button that shows an icon. */
export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <Button {...props} aria-label={label} className={cx("sys-button-icon", className)}>
      <span aria-hidden="true" className="sys-button-glyph">
        {children}
      </span>
    </Button>
  );
}

function ignore(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}
