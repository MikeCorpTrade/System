import type { ReactNode } from "react";

/** True for a value that must not be shown, above all not as 0. A real 0 is a value. */
export function isMissing(value: ReactNode): boolean {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean" ||
    (typeof value === "number" && !Number.isFinite(value))
  );
}
