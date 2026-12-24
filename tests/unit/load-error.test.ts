import { describe, expect, it } from "vitest";
import { ERROR_COPY, toErrorKind } from "../../lib/profile/load-error";

function body(code: string) {
  return { error: { code, message: "text" } };
}

describe("toErrorKind", () => {
  it.each([
    [400, "invalid_url", "invalid_url"],
    [404, "not_found", "not_found"],
    [504, "timeout", "timeout"],
    [503, "quota_exceeded", "quota"],
    [502, "source_error", "source_error"],
    [502, "invalid_response", "source_error"],
    [500, "internal_error", "source_error"],
  ])("maps %i %s to %s", (status, code, kind) => {
    expect(toErrorKind(status, body(code))).toBe(kind);
  });

  it.each([
    [504, "timeout"],
    [404, "not_found"],
    [503, "quota"],
    [500, "source_error"],
  ])("falls back to status %i when the body is not JSON", (status, kind) => {
    expect(toErrorKind(status, null)).toBe(kind);
  });

  it("treats an unknown code and status as a source error", () => {
    expect(toErrorKind(418, body("mystery"))).toBe("source_error");
    expect(toErrorKind(null, null)).toBe("source_error");
  });
});

describe("ERROR_COPY", () => {
  it("offers retry only for timeout and source errors", () => {
    const retryable = Object.entries(ERROR_COPY)
      .filter(([, copy]) => copy.canRetry)
      .map(([kind]) => kind)
      .sort();
    expect(retryable).toEqual(["source_error", "timeout"]);
  });
});
