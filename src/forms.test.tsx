import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field, Input, Select, Textarea } from "./index.ts";

const CONTROLS = [
  ["Input", Input, "INPUT"],
  ["Select", Select, "SELECT"],
  ["Textarea", Textarea, "TEXTAREA"],
] as const;

describe.each(CONTROLS)("%s", (_name, Control, tag) => {
  it("is linked to the label, the hint and the error of its Field", () => {
    render(
      <StrictMode>
        <Field label="City" hint="Where it is" error="Choose a city">
          <Control />
        </Field>
      </StrictMode>,
    );
    const control = screen.getByLabelText("City");
    expect(control.tagName).toBe(tag);
    expect(control).toHaveAccessibleName("City");
    expect(control).toHaveAccessibleDescription("Where it is Choose a city");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Choose a city")).toBeVisible();
  });

  it("has no description and is not invalid without a hint or an error", () => {
    render(
      <Field label="City" hint="" error="">
        <Control />
      </Field>,
    );
    const control = screen.getByLabelText("City");
    expect(control).not.toHaveAttribute("aria-describedby");
    expect(control).not.toHaveAttribute("aria-invalid");
  });

  it("keeps its own id and aria attributes inside a Field, also in server HTML", () => {
    const view = (
      <>
        <Field label="City" hint="Where it is" error="Choose a city">
          <Control id="mine" aria-describedby="more" aria-invalid={false} />
        </Field>
        <p id="more">More help</p>
      </>
    );
    const server = document.createElement("div");
    document.body.append(server);
    server.append(
      ...new DOMParser().parseFromString(renderToString(view), "text/html").body.childNodes,
    );
    const check = () => {
      const control = screen.getByLabelText("City");
      expect(control).toHaveAttribute("id", "mine");
      expect((control as HTMLInputElement).labels).toHaveLength(1);
      expect(control).toHaveAccessibleDescription("Where it is Choose a city More help");
      expect(control).toHaveAttribute("aria-invalid", "false");
    };
    check();
    server.remove();
    render(view);
    check();
  });

  it("lets its own name win over the label", () => {
    render(
      <Field label="City">
        <Control aria-label="City of departure" />
      </Field>,
    );
    expect(screen.getByLabelText("City of departure")).toHaveAccessibleName("City of departure");
  });

  it("works outside a Field, and forwards attributes, class and ref", () => {
    const ref = createRef<never>();
    render(<Control ref={ref} aria-label="City" className="mine" name="city" required disabled />);
    const control = screen.getByLabelText("City");
    expect(ref.current).toBe(control);
    expect(control).toHaveClass("sys-control", "mine");
    expect(control).toHaveAttribute("name", "city");
    expect(control).toBeRequired();
    expect(control).toBeDisabled();
    expect(control).not.toHaveAttribute("aria-labelledby");
  });
});

describe("Field", () => {
  it("gives the focus to a control with its own id when the label is clicked", () => {
    render(
      <Field label="City">
        <Input id="mine" />
      </Field>,
    );
    expect(screen.getByText("City").closest("label")?.control).toBe(screen.getByLabelText("City"));
  });

  it("forwards attributes, class and ref, and links two fields separately", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <>
        <Field label="One" hint="First" ref={ref} className="mine" data-testid="one">
          <Input />
        </Field>
        <Field label="Two" hint="Second">
          <Input />
        </Field>
      </>,
    );
    expect(ref.current).toBe(screen.getByTestId("one"));
    expect(ref.current).toHaveClass("sys-field", "mine");
    expect(screen.getByLabelText("One")).toHaveAccessibleDescription("First");
    expect(screen.getByLabelText("Two")).toHaveAccessibleDescription("Second");
  });
});

it("renders on the server without a style attribute, and shows hostile text as text", () => {
  const bad = '"><img src=x onerror=alert(1)>';
  const html = renderToString(
    <StrictMode>
      <Field label={bad} hint={bad} error={bad}>
        <Input defaultValue={bad} placeholder={bad} />
      </Field>
      <Field label={bad}>
        <Textarea defaultValue={bad} />
      </Field>
      <Select aria-label={bad}>
        <option value={bad}>{bad}</option>
      </Select>
    </StrictMode>,
  );
  expect(html).not.toContain("<img");
  expect(html).not.toContain("style=");
});

it("is sent with its form, with default and typed values", () => {
  render(
    <form data-testid="form">
      <Input name="city" defaultValue="Oslo" />
      <Input name="closed" defaultValue="x" disabled />
      <Select name="unit" defaultValue="f" aria-label="Unit">
        <option value="c">Celsius</option>
        <option value="f">Fahrenheit</option>
      </Select>
      <Textarea name="notes" aria-label="Notes" />
    </form>,
  );
  fireEvent.change(screen.getByLabelText("Notes"), { target: { value: "Two\nlines" } });
  const data = new FormData(screen.getByTestId<HTMLFormElement>("form"));
  expect(Object.fromEntries(data)).toMatchObject({ city: "Oslo", unit: "f" });
  expect(String(data.get("notes")).replace("\r", "")).toBe("Two\nlines");
  expect(data.has("closed")).toBe(false);
});

it("does not compile a checkbox or a multiple select", () => {
  // @ts-expect-error Input is only for a box to type in
  expect(<Input type="checkbox" />).toBeTruthy();
  // @ts-expect-error Select holds one choice
  expect(<Select multiple />).toBeTruthy();
});

it("marks an empty control in a Field with a blank placeholder, and keeps a real one", () => {
  render(
    <>
      <Field label="City">
        <Input />
      </Field>
      <Field label="Notes">
        <Textarea placeholder="Two lines at most" />
      </Field>
      <Input aria-label="Search" />
    </>,
  );
  expect(screen.getByLabelText("City")).toHaveAttribute("placeholder", " ");
  expect(screen.getByLabelText("Notes")).toHaveAttribute("placeholder", "Two lines at most");
  expect(screen.getByLabelText("Search")).not.toHaveAttribute("placeholder");
});
