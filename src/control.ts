import { createContext, useContext, type AriaAttributes } from "react";
import { cx } from "./cx.ts";

interface FieldLinks {
  labelId: string;
  /** Ids of the hint and of the error, when there are any. */
  describedBy: string;
  invalid: boolean;
}

export const FieldContext = createContext<FieldLinks | null>(null);

/** Links a control to the Field around it, if any. What the control says itself is kept. */
export function useFieldLinks(own: AriaAttributes): AriaAttributes {
  const field = useContext(FieldContext);
  if (!field) return {};
  return {
    "aria-labelledby": own["aria-labelledby"] ?? (own["aria-label"] ? undefined : field.labelId),
    "aria-describedby": cx(field.describedBy, own["aria-describedby"]) || undefined,
    "aria-invalid": own["aria-invalid"] ?? (field.invalid || undefined),
  };
}

/**
 * In a Field, a blank placeholder tells the styles that the control is empty, so that the label can
 * take the place of the value. A real placeholder is kept, and the label stays above it.
 */
export function usePlaceholder(own: string | undefined): string | undefined {
  const field = useContext(FieldContext);
  return own || (field ? " " : undefined);
}
