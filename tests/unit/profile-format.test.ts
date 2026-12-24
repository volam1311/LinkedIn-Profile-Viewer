import { describe, expect, it } from "vitest";
import {
  formatDuration,
  formatMonth,
  formatRange,
  initials,
  profileSections,
} from "../../lib/profile/format";
import type { Profile } from "../../lib/profile/types";

const NOW = new Date(2026, 11, 24);

describe("formatMonth", () => {
  it.each([
    ["2023-03", "Mar 2023"],
    ["2018", "2018"],
    [null, null],
    ["2023-13", null],
    ["soon", null],
  ])("%s gives %s", (input, expected) => {
    expect(formatMonth(input)).toBe(expected);
  });
});

describe("formatRange", () => {
  it("shows both ends", () => {
    expect(formatRange("2020-06", "2023-02")).toBe("Jun 2020 – Feb 2023");
  });

  it("ends a current role with Present", () => {
    expect(formatRange("2023-03", null, true)).toBe("Mar 2023 – Present");
  });

  it("shows only the known end when the start is missing", () => {
    expect(formatRange(null, "2019")).toBe("2019");
  });

  it("shows nothing when both dates are missing", () => {
    expect(formatRange(null, null)).toBeNull();
  });
});

describe("formatDuration", () => {
  it("counts years and months inclusively", () => {
    expect(formatDuration("2016-02", "2017-07", false, NOW)).toBe("1 year 6 months");
  });

  it("uses today for a current role", () => {
    expect(formatDuration("2026-01", null, true, NOW)).toBe("1 year");
  });

  it("uses singular units", () => {
    expect(formatDuration("2020-01", "2020-01", false, NOW)).toBe("1 month");
  });

  it("returns null when a month is unknown", () => {
    expect(formatDuration("2018", "2019-05", false, NOW)).toBeNull();
    expect(formatDuration("2018-01", null, false, NOW)).toBeNull();
  });

  it("returns null when the end is before the start", () => {
    expect(formatDuration("2020-05", "2019-01", false, NOW)).toBeNull();
  });
});

describe("initials", () => {
  it.each([
    ["Avery Quill", "AQ"],
    ["avery", "A"],
    ["Avery Middle Quill", "AQ"],
    ["  ", ""],
    [null, ""],
  ])("%s gives %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe("profileSections", () => {
  const base: Profile = {
    slug: "sample",
    linkedinUrl: "https://www.linkedin.com/in/sample",
    name: "Sample Person",
    headline: null,
    photoUrl: null,
    location: null,
    about: "   ",
    experience: [
      {
        title: null,
        company: null,
        companyUrl: null,
        startDate: null,
        endDate: null,
        isCurrent: false,
        location: "Somewhere",
        description: null,
      },
    ],
    education: [{ school: "Sample School", degree: null, field: null, startDate: null, endDate: null }],
    skills: ["SQL", " ", ""],
  };

  it("drops blank about, empty entries and blank skills", () => {
    const sections = profileSections(base);
    expect(sections.about).toBeNull();
    expect(sections.experience).toEqual([]);
    expect(sections.education).toHaveLength(1);
    expect(sections.skills).toEqual(["SQL"]);
  });
});
