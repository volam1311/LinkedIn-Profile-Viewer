import { describe, expect, it } from "vitest";
import { initials } from "../../lib/profile/initials";

describe("initials", () => {
  it.each([
    ["Avery Quill", "avery-quill", "AQ"],
    ["Avery Jo Quill", "x", "AQ"],
    ["avery", "x", "A"],
    ["Ánh Nguyễn", "x", "ÁN"],
    [null, "avery-quill", "AQ"],
    ["   ", "jo_doe", "JD"],
    [null, "---", "?"],
  ])("%j / %j gives %j", (name, slug, expected) => {
    expect(initials(name, slug)).toBe(expected);
  });
});
