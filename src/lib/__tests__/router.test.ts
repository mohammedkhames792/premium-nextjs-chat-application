import { afterEach, describe, expect, it } from "vitest";
import { navigate } from "@/lib/router";

describe("navigate", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "#/login");
  });

  it("pushes a new history entry by default", () => {
    window.history.replaceState(null, "", "#/login");
    navigate("/chat");
    expect(window.location.hash).toBe("#/chat");
  });

  it("replaces the current entry when asked", () => {
    window.history.replaceState(null, "", "#/login");
    const length = window.history.length;
    navigate("/chat", "replace");
    expect(window.location.hash).toBe("#/chat");
    expect(window.history.length).toBe(length);
  });
});
