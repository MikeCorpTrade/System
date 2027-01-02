import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { FieldContext } from "./control.ts";
import { cx } from "./cx.ts";
import { isMissing } from "./missing.ts";

export interface FieldProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  /** Name of the control, shown inside it: in place of the value while it is empty, then above it. */
  label: ReactNode;
  /** Help, shown below the control. */
  hint?: ReactNode;
  /** What is wrong and how to correct it. Also marks the control as invalid. */
  error?: string | undefined;
  /** One control: `Input`, `Select` or `Textarea`. */
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** A label, one control, and its hint and error, linked for assistive technology. */
export function Field({ label, hint, error, className, children, ...props }: FieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = isMissing(hint) ? undefined : `${id}-hint`;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div {...props} className={cx("sys-field", className)}>
      {/* The label contains the control, so a click works whatever the id of the control is. */}
      <label className="sys-field-main">
        <span id={labelId} className="sys-label">
          {label}
        </span>
        <FieldContext
          value={{ labelId, describedBy: cx(hintId, errorId), invalid: Boolean(error) }}
        >
          {children}
        </FieldContext>
      </label>
      {hintId && (
        <div id={hintId} className="sys-field-hint">
          {hint}
        </div>
      )}
      {errorId && (
        <div id={errorId} className="sys-field-error">
          {error}
        </div>
      )}
    </div>
  );
}
