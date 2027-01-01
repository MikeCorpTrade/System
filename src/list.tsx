import type { HTMLAttributes, LiHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "./cx.ts";
import { isMissing } from "./missing.ts";

export interface ListProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  "dangerouslySetInnerHTML"
> {
  ref?: Ref<HTMLUListElement>;
}

/** A list of `ListItem`. Give it a name with `aria-label` or `aria-labelledby`. */
export function List({ className, ...props }: ListProps) {
  // Safari drops the list semantics of a list without bullets, unless the role is explicit.
  return <ul {...props} role="list" className={cx("sys-list", className)} />;
}

/** A state always comes with its word: colour alone is not enough. */
type ItemState =
  | { state?: undefined; stateLabel?: undefined }
  | { state: "active" | "done" | "locked"; stateLabel: string };

interface ItemContent extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "children" | "title" | "value" | "dangerouslySetInnerHTML"
> {
  title: ReactNode;
  detail?: ReactNode;
  /** Before the title: an icon or the main button. */
  leading?: ReactNode;
  /** After the text, such as an amount. */
  value?: ReactNode;
  /** Secondary buttons, last. */
  actions?: ReactNode;
  ref?: Ref<HTMLLIElement>;
}

export type ListItemProps = ItemContent & ItemState;

export function ListItem({
  title,
  detail,
  leading,
  value,
  actions,
  state,
  stateLabel,
  className,
  ...props
}: ListItemProps) {
  return (
    <li {...props} className={cx("sys-item", state && `sys-item-${state}`, className)}>
      {!isMissing(leading) && <div className="sys-item-side sys-item-leading">{leading}</div>}
      <div className="sys-item-body">
        <div className="sys-item-title">{title}</div>
        {!isMissing(detail) && <div className="sys-item-detail">{detail}</div>}
        {state && <div className="sys-item-state">{stateLabel}</div>}
      </div>
      {!isMissing(value) && <div className="sys-item-value">{value}</div>}
      {!isMissing(actions) && <div className="sys-item-side sys-item-actions">{actions}</div>}
    </li>
  );
}
