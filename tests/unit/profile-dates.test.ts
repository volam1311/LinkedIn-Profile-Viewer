import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDuration,
  formatRange,
  monthIndexOf,
  spanMonths,
  toMonthIndex,
} from "../../lib/profile/dates";

const DEC_2026 = monthIndexOf(new Date(Date.UTC(2026, 11, 15)));

describe("toMonthIndex", () => {
  it("reads year-month values", () => {
    expect(toMonthIndex("2023-03", "start")).toBe(2023 * 12 + 2);
  });

  it("puts year-only starts in January and ends in December", () => {
    expect(toMonthIndex("2017", "start")).toBe(2017 * 12);
    expect(toMonthIndex("2017", "end")).toBe(2017 * 12 + 11);
  });

  it.each([null, "", "March 2023", "2023-13", "2023-00"])("rejects %j", (value) => {
    expect(toMonthIndex(value, "start")).toBeNull();
  });
});

describe("formatDate and formatRange", () => {
  it("formats months and years", () => {
    expect(formatDate("2023-03")).toBe("Mar 2023");
    expect(formatDate("2019")).toBe("2019");
    expect(formatDate(null)).toBeNull();
  });

  it.each([
    ["2023-03", null, true, "Mar 2023 – present"],
    ["2020-06", "2023-02", false, "Jun 2020 – Feb 2023"],
    ["2018", "2019", false, "2018 – 2019"],
    ["2019", "2019", false, "2019"],
    [null, "2019", false, "2019"],
    [null, null, false, ""],
  ] as const)("formats %j to %j", (start, end, current, expected) => {
    expect(formatRange(start, end, current)).toBe(expected);
  });
});

describe("formatDuration and spanMonths", () => {
  it.each([
    [1, "1 month"],
    [12, "1 year"],
    [18, "1 year 6 months"],
    [46, "3 years 10 months"],
    [0, ""],
  ])("formats %i months as %j", (months, expected) => {
    expect(formatDuration(months)).toBe(expected);
  });

  it("counts both end months", () => {
    expect(spanMonths("2020-06", "2023-02", false, DEC_2026)).toBe(33);
  });

  it("counts a current role up to now", () => {
    expect(spanMonths("2023-03", null, true, DEC_2026)).toBe(46);
  });

  it("returns null for missing or reversed dates", () => {
    expect(spanMonths(null, "2023-02", false, DEC_2026)).toBeNull();
    expect(spanMonths("2023-02", null, false, DEC_2026)).toBeNull();
    expect(spanMonths("2023-02", "2022-01", false, DEC_2026)).toBeNull();
  });
});
