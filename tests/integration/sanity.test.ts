import { describe, expect, it } from "vitest";

describe("integration test setup", () => {
  it("runs an async assertion", async () => {
    const value = await Promise.resolve("ok");
    expect(value).toBe("ok");
  });
});
