import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ErrorBoundary } from "./error-boundary";

describe("ErrorBoundary", () => {
  it("switches to the failed state after a render error", () => {
    expect(ErrorBoundary.getDerivedStateFromError()).toEqual({ failed: true });
  });

  it("shows children normally and a recovery message after a failure", () => {
    const boundary = new ErrorBoundary({ children: "treść" });
    expect(boundary.render()).toBe("treść");
    boundary.state = { failed: true };
    const html = renderToStaticMarkup(boundary.render() as ReactElement);
    expect(html).toContain("Odśwież stronę");
    expect(html).toContain('role="alert"');
  });
});
