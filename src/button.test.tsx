import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button, buttonClass, IconButton } from "./button.tsx";

describe("Button", () => {
  it("renders on the server without a style attribute", () => {
    const html = renderToString(<Button>Save</Button>);
    expect(html).toContain("Save");
    expect(html).not.toContain("style=");
  });

  it("forwards attributes, class and ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button variant="primary" size="lg" className="mine" name="save" ref={ref}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("sys-button-primary", "sys-button-lg", "mine");
    expect(button).toHaveAttribute("name", "save");
    expect(ref.current).toBe(button);
  });

  it("submits a form only when asked to", () => {
    const submit = vi.fn((event: Event) => event.preventDefault());
    render(
      <form ref={(form) => form?.addEventListener("submit", submit)}>
        <Button>Plain</Button>
        <Button type="submit">Send</Button>
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Plain" }));
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(submit).toHaveBeenCalledOnce();
  });

  it("ignores every click while loading, and keeps its label and focus", () => {
    const click = vi.fn();
    const parent = vi.fn();
    const submit = vi.fn((event: Event) => event.preventDefault());
    const ui = (loading: boolean) => (
      <form onClick={parent} ref={(form) => form?.addEventListener("submit", submit)}>
        <Button type="submit" loading={loading} onClick={click}>
          Send
        </Button>
      </form>
    );
    const { rerender } = render(ui(false));
    const button = screen.getByRole("button", { name: "Send" });
    button.focus();
    fireEvent.click(button);
    rerender(ui(true));
    fireEvent.click(button);
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    expect(parent).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveFocus();
    rerender(ui(false));
    expect(button).not.toHaveAttribute("aria-busy");
    expect(button).not.toHaveAttribute("aria-disabled");
  });

  it("gives its look to a link, and danger keeps its colour", () => {
    render(
      <a href="/next" className={buttonClass({ variant: "ghost", size: "sm", tone: "reward" })}>
        Next
      </a>,
    );
    expect(screen.getByRole("link")).toHaveClass("sys-button", "sys-button-ghost", "sys-button-sm");
    expect(screen.getByRole("link")).toHaveClass("sys-tone-reward");
    expect(buttonClass({ variant: "danger", tone: "info" })).toContain("sys-tone-danger");
    expect(buttonClass()).toBe("sys-button sys-button-outline sys-button-md sys-tone-info");
  });
});

describe("IconButton", () => {
  it("is named by its label, not by its icon", () => {
    const click = vi.fn();
    render(
      <StrictMode>
        <IconButton label="Close" onClick={click}>
          x
        </IconButton>
      </StrictMode>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(click).toHaveBeenCalledOnce();
    expect(screen.getByText("x")).toHaveAttribute("aria-hidden", "true");
  });
});
