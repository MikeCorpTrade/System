import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, List, ListItem, Panel, Progress, Stat, Table, type TableColumn } from "./index.ts";

interface Row {
  id: number;
  name: string;
}
const COLUMNS: TableColumn<Row>[] = [
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "id", header: "Number", numeric: true, cell: (r) => r.id },
];
const table = (rows: Row[]) => (
  <Table caption="People" columns={COLUMNS} rows={rows} rowKey={(r) => r.id} empty="Nobody yet" />
);

describe("every data component", () => {
  it("renders on the server without a style attribute, and shows hostile text as text", () => {
    const bad = "<img src=x onerror=alert(1)>";
    const html = renderToString(
      <StrictMode>
        <Panel>{bad}</Panel>
        <Badge>{bad}</Badge>
        <Stat label={bad} value={bad} note={bad} />
        <Progress label={bad} value={12.5} valueText={bad} />
        <List>
          <ListItem title={bad} detail={bad} value={bad} state="done" stateLabel={bad} />
        </List>
        {table([{ id: 1, name: bad }])}
      </StrictMode>,
    );
    expect(html).not.toContain("<img");
    expect(html).not.toContain("style=");
    expect(html).toContain('width="12.5%"');
  });

  it("forwards attributes, class and ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <>
        <Panel as="section" aria-label="Box" className="mine" ref={ref} emphasis="active" />
        <Badge id="b">New</Badge>
        <Stat data-testid="s" className="mine" label="A" value="1" />
      </>,
    );
    expect(ref.current).toBe(screen.getByRole("region", { name: "Box" }));
    expect(ref.current).toHaveClass("sys-panel", "sys-panel-active", "mine");
    expect(screen.getByText("New")).toHaveAttribute("id", "b");
    expect(screen.getByTestId("s")).toHaveClass("sys-stat", "mine");
  });
});

describe("Stat", () => {
  it.each([null, undefined, "", NaN, Infinity, false])("says that %s is missing", (value) => {
    render(<Stat label="Total" value={value} empty="No total yet" />);
    expect(screen.getByText("No total yet")).toBeInTheDocument();
    expect(screen.queryByText("0")).toBeNull();
  });

  it.each([
    [0, "0"],
    [-3, "-3"],
    ["-$5", "-$5"],
  ])("shows %s", (value, text) => {
    render(<Stat label="Total" value={value} note={0} />);
    expect(screen.getByText(text, { selector: ".sys-stat-value" })).toBeInTheDocument();
    expect(screen.queryByText("No data")).toBeNull();
  });
});

describe("Progress", () => {
  it.each([
    [0, 0],
    [37.5, 37.5],
    [140, 100],
    [-20, 0],
  ])("draws and announces %d as %d", (value, share) => {
    const { container } = render(<Progress label="Level" value={value} valueText="some" />);
    const bar = screen.getByRole("progressbar", { name: "Level" });
    expect(bar).toHaveAttribute("aria-valuenow", String(share));
    expect(bar).toHaveAttribute("aria-valuetext", "some");
    expect(container.querySelector("rect")).toHaveAttribute("width", `${share}%`);
  });

  it.each([null, NaN, Infinity])("says that %s is missing, even with a hidden label", (value) => {
    const { container } = render(
      <Progress label="Level" hideLabel value={value} valueText="NaN %" empty="No level yet" />,
    );
    const bar = screen.getByRole("progressbar", { name: "Level" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(container.querySelector("rect")).toHaveAttribute("width", "0%");
    expect(screen.getByText("No level yet")).toBeVisible();
    expect(screen.queryByText("NaN %")).toBeNull();
  });
});

describe("List", () => {
  it("is a list, and writes the state of an item", () => {
    render(
      <List aria-label="Jobs">
        <ListItem title="One" />
        <ListItem title="Two" value={0} state="locked" stateLabel="Locked until level 5" />
      </List>,
    );
    const items = within(screen.getByRole("list", { name: "Jobs" })).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent("TwoLocked until level 50");
  });

  it("does not compile a state without its word", () => {
    // @ts-expect-error stateLabel is required with state
    expect(<ListItem title="One" state="done" />).toBeTruthy();
  });
});

describe("Table", () => {
  it("names the table, its columns and its rows", () => {
    render(table([{ id: 7, name: "Ada" }]));
    expect(screen.getByRole("table", { name: "People" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "People" })).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByRole("columnheader")).toHaveLength(2);
    expect(screen.getByRole("rowheader", { name: "Ada" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "7" })).toHaveClass("sys-numeric");
  });

  it("says that it is empty", () => {
    render(table([]));
    expect(screen.getByRole("cell", { name: "Nobody yet" })).toHaveAttribute("colspan", "2");
  });
});
