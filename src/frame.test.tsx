import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Frame, type FrameVariant } from "./frame.tsx";

const VARIANTS: [FrameVariant, number][] = [
  ["corners", 8],
  ["octagon", 8],
  ["lines", 6],
];
const art = (root: ParentNode) => root.querySelectorAll(".sys-frame-art > *");

describe("Frame", () => {
  it.each(VARIANTS)("renders %s and its content in the server HTML", (variant, parts) => {
    const html = renderToString(<Frame variant={variant}>Content</Frame>);
    const { body } = new DOMParser().parseFromString(html, "text/html");
    expect(body.textContent).toBe("Content");
    expect(art(body)).toHaveLength(parts);
    expect(html).not.toContain("style=");
  });

  it("hides the border from assistive technology and keeps the content reachable", () => {
    const { container } = render(
      <Frame>
        <a href="/next">Open</a>
      </Frame>,
    );
    expect(container.querySelector(".sys-frame-art")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link", { name: "Open" })).toBeInTheDocument();
  });

  it("is still by default and animates on request", () => {
    const { container, rerender } = render(<Frame>x</Frame>);
    expect(container.firstChild).not.toHaveClass("sys-frame-animate");
    rerender(<Frame animate>x</Frame>);
    expect(container.firstChild).toHaveClass("sys-frame-animate");
  });

  it("fills on request, on every shape", () => {
    const { container, rerender } = render(<Frame>x</Frame>);
    expect(container.querySelector(".sys-frame-fill")).toBeNull();
    for (const [variant, parts] of VARIANTS) {
      rerender(
        <Frame variant={variant} fill>
          x
        </Frame>,
      );
      expect(art(container)).toHaveLength(parts + 1);
      expect(container.querySelectorAll(".sys-frame-fill-octagon")).toHaveLength(
        variant === "octagon" ? 1 : 0,
      );
    }
  });

  it("marks a page entrance", () => {
    const { container, rerender } = render(<Frame animate>x</Frame>);
    expect(container.firstChild).not.toHaveClass("sys-frame-page");
    rerender(<Frame animate="page">x</Frame>);
    expect(container.firstChild).toHaveClass("sys-frame-animate", "sys-frame-page");
  });

  it("unrolls without the other entrances", () => {
    const { container } = render(<Frame animate="unroll">x</Frame>);
    expect(container.firstChild).toHaveClass("sys-frame-unroll");
    expect(container.firstChild).not.toHaveClass("sys-frame-animate");
  });

  it("forwards tag, tone, class, attributes and ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Frame as="section" tone="danger" className="mine" aria-label="Alert" ref={ref}>
        x
      </Frame>,
    );
    const region = screen.getByRole("region", { name: "Alert" });
    expect(region).toHaveClass("sys-frame", "sys-tone-danger", "mine");
    expect(ref.current).toBe(region);
  });

  it("survives repeated mounts and replays in StrictMode without a warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const ui = (run: number) => (
      <StrictMode>
        <Frame key={run} animate>
          run {run}
        </Frame>
      </StrictMode>
    );
    for (let cycle = 0; cycle < 5; cycle++) {
      const { container, rerender, unmount } = render(ui(0));
      const before = art(container)[0];
      rerender(ui(1));
      expect(art(container)).toHaveLength(8);
      expect(art(container)[0]).not.toBe(before);
      unmount();
      expect(container).toBeEmptyDOMElement();
    }
    expect(error).not.toHaveBeenCalled();
  });

  it("shows hostile text as text", () => {
    const hostile = `<img src=x onerror="alert(1)"><script>alert(1)</script>`;
    const { container } = render(<Frame title={hostile}>{hostile}</Frame>);
    expect(container).toHaveTextContent(hostile);
    expect(container.querySelector("img, script")).toBeNull();
  });
});
