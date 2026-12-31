import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Background } from "./background.tsx";

describe("Background", () => {
  it.each(["none", "grid", "lines"] as const)(
    "renders the %s pattern as one element",
    (variant) => {
      const { container } = render(<Background variant={variant}>Content</Background>);
      expect(container.querySelectorAll("*")).toHaveLength(1);
      expect(screen.getByText("Content")).toHaveClass(`sys-background-${variant}`);
    },
  );

  it("defaults to the grid and forwards class, attributes and ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Background className="mine" id="page" ref={ref}>
        x
      </Background>,
    );
    expect(ref.current).toHaveClass("sys-background-grid", "mine");
    expect(ref.current).toHaveAttribute("id", "page");
  });

  it("writes no style attribute in the server HTML", () => {
    expect(renderToString(<Background>x</Background>)).not.toContain("style=");
  });
});
