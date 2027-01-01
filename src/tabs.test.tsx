import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tabs, type TabItem } from "./tabs.tsx";

type Name = "day" | "week" | "month";
const ITEMS: TabItem<Name>[] = [
  { value: "day", label: "Day", content: "Day content" },
  { value: "week", label: "Week", content: "Week content", disabled: true },
  { value: "month", label: "Month", content: "Month content" },
];

function Example({ onChange }: { onChange?: (value: Name) => void }) {
  const [value, setValue] = useState<Name>("day");
  const change = (next: Name) => {
    onChange?.(next);
    setValue(next);
  };
  return <Tabs items={ITEMS} value={value} onValueChange={change} label="Period" />;
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs", () => {
  it("renders the selected view in the server HTML", () => {
    const html = renderToString(<Example />);
    expect(html).toContain("Day content");
    expect(html).not.toContain("Month content");
    expect(html).not.toContain("style=");
  });

  it("links the group, the selected tab and its panel", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Period" })).toBeInTheDocument();
    const panel = screen.getByRole("tabpanel", { name: "Day" });
    expect(tab("Day")).toHaveAttribute("aria-selected", "true");
    expect(tab("Day")).toHaveAttribute("aria-controls", panel.id);
    expect(tab("Month")).toHaveAttribute("aria-selected", "false");
    expect(tab("Month")).not.toHaveAttribute("aria-controls");
  });

  it("moves with the keyboard, skips a disabled tab and keeps one tab stop", () => {
    const change = vi.fn();
    render(
      <StrictMode>
        <Example onChange={change} />
      </StrictMode>,
    );
    tab("Day").focus();
    fireEvent.keyDown(tab("Day"), { key: "ArrowRight" });
    expect(tab("Month")).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Month content");
    expect(screen.getAllByRole("tab").map((el) => el.tabIndex)).toEqual([-1, -1, 0]);
    fireEvent.keyDown(tab("Month"), { key: "Home" });
    expect(tab("Day")).toHaveFocus();
    fireEvent.keyDown(tab("Day"), { key: "ArrowRight", altKey: true });
    expect(tab("Day")).toHaveFocus();
    expect(change.mock.calls).toEqual([["month"], ["day"]]);
  });

  it("selects on click, once, and never a disabled tab", () => {
    const change = vi.fn();
    render(<Example onChange={change} />);
    fireEvent.click(tab("Day"));
    fireEvent.click(tab("Week"));
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(tab("Month"));
    expect(change).toHaveBeenCalledExactlyOnceWith("month");
  });

  it("stays reachable when the selected value is disabled or unknown", () => {
    const { rerender } = render(
      <Tabs items={ITEMS} value="week" onValueChange={() => undefined} label="Period" />,
    );
    expect(tab("Day").tabIndex).toBe(0);
    rerender(
      <Tabs<string> items={ITEMS} value="none" onValueChange={() => undefined} label="Period" />,
    );
    expect(tab("Day").tabIndex).toBe(0);
    expect(screen.queryByRole("tabpanel")).toBeNull();
  });
});
