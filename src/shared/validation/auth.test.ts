import { describe, expect, it } from "vitest";

import { loginSchema, registerSchema, verifyCodeSchema } from "./auth";

describe("loginSchema", () => {
  it("trims and lowercases the e-mail", () => {
    expect(loginSchema.parse({ email: "  Jan.Kowalski@Example.com " })).toEqual({
      email: "jan.kowalski@example.com",
    });
  });

  it("rejects an invalid e-mail", () => {
    expect(loginSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts a valid company name", () => {
    const result = registerSchema.parse({ email: "biuro@example.com", companyName: " Remonty Przykładowe " });
    expect(result.companyName).toBe("Remonty Przykładowe");
  });

  it("rejects a company name shorter than 2 characters", () => {
    expect(registerSchema.safeParse({ email: "biuro@example.com", companyName: "A" }).success).toBe(false);
  });

  it("rejects a company name longer than 120 characters", () => {
    expect(registerSchema.safeParse({ email: "biuro@example.com", companyName: "A".repeat(121) }).success).toBe(false);
  });
});

describe("verifyCodeSchema", () => {
  it("accepts exactly 6 digits", () => {
    expect(verifyCodeSchema.parse({ code: " 012345 " })).toEqual({ code: "012345" });
  });

  it.each(["12345", "1234567", "12a456", ""])("rejects %j", (code) => {
    expect(verifyCodeSchema.safeParse({ code }).success).toBe(false);
  });
});
