import { useId, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { cx } from "./cx.ts";
import { nextIndex } from "./roving.ts";

export interface TabItem<Value extends string = string> {
  value: Value;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<Value extends string = string> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "dangerouslySetInnerHTML"
> {
  items: readonly TabItem<Value>[];
  /** The selected tab. The application owns it. */
  value: Value;
  onValueChange: (value: Value) => void;
  /** Accessible name of the group of tabs. */
  label: string;
  ref?: Ref<HTMLDivElement>;
}

/** One view at a time. Arrows, Home and End move to a tab and select it. */
export function Tabs<Value extends string>({
  items,
  value,
  onValueChange,
  label,
  className,
  ...props
}: TabsProps<Value>) {
  const id = useId();
  const selected = items.findIndex((item) => item.value === value);
  const current = items[selected];
  // One tab must stay reachable, even when the selected one is missing or disabled.
  const entry = current && !current.disabled ? selected : items.findIndex((item) => !item.disabled);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = nextIndex(
      event.key,
      index,
      items.map((item) => item.disabled ?? false),
    );
    const target = next === undefined ? undefined : items[next];
    if (next === undefined || !target) return;
    event.preventDefault();
    const tab = event.currentTarget.parentElement?.children[next];
    if (tab instanceof HTMLElement) tab.focus();
    onValueChange(target.value);
  }

  return (
    <div {...props} className={cx("sys-tabs", "sys-tone-info", className)}>
      <div role="tablist" aria-label={label} className="sys-tab-list">
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === selected}
            aria-controls={index === selected ? `${id}-panel` : undefined}
            tabIndex={index === entry ? 0 : -1}
            disabled={item.disabled}
            className="sys-tab"
            onClick={() => index !== selected && onValueChange(item.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {current && (
        <div
          key={current.value}
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${selected}`}
          tabIndex={0}
          className="sys-tab-panel"
        >
          {current.content}
        </div>
      )}
    </div>
  );
}
