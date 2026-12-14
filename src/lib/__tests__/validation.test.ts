import { describe, expect, it } from "vitest";
import { forgotSchema, groupSchema, loginSchema, registerSchema } from "@/lib/validation";

describe("loginSchema", () => {
  it("accepts a valid payload", () => {
    expect(loginSchema.safeParse({ email: "demo@lumora.app", password: "Demo1234", remember: true }).success).toBe(
      true,
    );
  });

  it("rejects invalid emails and empty passwords", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "", remember: false }).success).toBe(false);
  });
});

describe("registerSchema", () => {
  const base = {
    name: "Jane Cooper",
    email: "jane@example.com",
    password: "Secret123",
    confirm: "Secret123",
    terms: true,
  };

  it("accepts a complete registration", () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...base, confirm: "Different1" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "confirm")).toBe(true);
    }
  });

  it("requires letters and numbers in the password", () => {
    expect(registerSchema.safeParse({ ...base, password: "onlyletters", confirm: "onlyletters" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "12345678", confirm: "12345678" }).success).toBe(false);
  });

  it("requires accepting the terms", () => {
    expect(registerSchema.safeParse({ ...base, terms: false }).success).toBe(false);
  });
});

describe("forgotSchema / groupSchema", () => {
  it("validates reset emails", () => {
    expect(forgotSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
    expect(forgotSchema.safeParse({ email: "" }).success).toBe(false);
  });

  it("requires a group name of at least two characters", () => {
    expect(groupSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(groupSchema.safeParse({ name: "Weekend" }).success).toBe(true);
  });
});
