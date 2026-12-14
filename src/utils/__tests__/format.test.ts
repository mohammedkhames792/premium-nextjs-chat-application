import { describe, expect, it } from "vitest";
import { fileExtension, formatBytes, initials, simpleHash } from "@/utils/format";

describe("initials", () => {
  it("takes the first letters of first and last name", () => {
    expect(initials("Sofia Marchetti")).toBe("SM");
    expect(initials("  Alex  Morgan  ")).toBe("AM");
  });

  it("handles single names and empty input", () => {
    expect(initials("Lumora")).toBe("LU");
    expect(initials("")).toBe("?");
  });
});

describe("formatBytes", () => {
  it("formats bytes, kilobytes and megabytes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});

describe("fileExtension", () => {
  it("returns an upper-case extension capped at four characters", () => {
    expect(fileExtension("release-notes.md")).toBe("MD");
    expect(fileExtension("photo.jpeg")).toBe("JPEG");
    expect(fileExtension("README")).toBe("FILE");
  });
});

describe("simpleHash", () => {
  it("is deterministic and prefixes the result", () => {
    expect(simpleHash("Demo1234")).toBe(simpleHash("Demo1234"));
    expect(simpleHash("Demo1234")).not.toBe(simpleHash("demo1234"));
    expect(simpleHash("x")).toMatch(/^h/);
  });
});
