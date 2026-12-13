import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

describe("shared React installation", () => {
  it("renders an element with the configured React DOM runtime", () => {
    expect(renderToString(createElement("span", null, "WebStudio"))).toBe(
      "<span>WebStudio</span>",
    );
  });
});
