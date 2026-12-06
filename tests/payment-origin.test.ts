import { describe, expect, test } from "bun:test";
import { paymentOrigin } from "../src/lib/payment-origin";

describe("Stripe return origins", () => {
  test("custom domain checkout returns to the same HTTPS domain", () => {
    expect(paymentOrigin("https://barnmappen.se", "https://barnmappen.se/_serverFn/checkout")).toBe("https://barnmappen.se");
  });
  test("preview remains supported", () => {
    expect(paymentOrigin("https://id-preview--example.lovable.app", "https://id-preview--example.lovable.app/_serverFn/checkout")).toBe("https://id-preview--example.lovable.app");
  });
  test("cannot redirect a customer to another domain", () => {
    expect(() => paymentOrigin("https://attacker.example", "https://barnmappen.se/_serverFn/checkout")).toThrow();
  });
  test("rejects paths, credentials and insecure production URLs", () => {
    for (const candidate of ["https://barnmappen.se/other", "https://person@barnmappen.se", "https://barnmappen.se/"]) {
      expect(() => paymentOrigin(candidate, "https://barnmappen.se/_serverFn/checkout")).toThrow();
    }
    expect(() => paymentOrigin("http://barnmappen.se", "http://barnmappen.se/_serverFn/checkout")).toThrow();
  });
  test("local preview is allowed", () => {
    expect(paymentOrigin("http://localhost:8080", "http://localhost:8080/_serverFn/checkout")).toBe("http://localhost:8080");
  });
});