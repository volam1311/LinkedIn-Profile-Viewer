import { describe, expect, it } from "vitest";
import fixture from "../fixtures/apify-profile.json";
import { monthIndexOf } from "../../lib/profile/dates";
import { buildTimeline, careerSummary } from "../../lib/profile/timeline";
import type { Experience, Profile } from "../../lib/profile/types";
import { mapApifyProfile } from "../../lib/providers/apify-mapper";
import { apifyProfileSchema } from "../../lib/providers/apify-schema";

const DEC_2026 = monthIndexOf(new Date(Date.UTC(2026, 11, 15)));
const sample = mapApifyProfile(apifyProfileSchema.parse(fixture[0]));

function job(overrides: Partial<Experience>): Experience {
  return {
    title: "Engineer",
    company: "Example Co",
    companyUrl: null,
    startDate: null,
    endDate: null,
    isCurrent: false,
    location: null,
    description: null,
    ...overrides,
  };
}

function profileWith(experience: Experience[]): Profile {
  return { ...sample, experience, education: [] };
}

describe("buildTimeline", () => {
  it("spans the sample profile from its first year to the year after now", () => {
    const timeline = buildTimeline(sample, DEC_2026);
    expect(timeline?.startYear).toBe(2017);
    expect(timeline?.endYear).toBe(2027);
    expect(timeline?.ticks.map((t) => t.year)).toEqual([2017, 2019, 2021, 2023, 2025]);
  });

  it("puts jobs on lanes above studies and marks the current role", () => {
    const lanes = buildTimeline(sample, DEC_2026)?.lanes ?? [];
    expect(lanes.map((lane) => lane.map((bar) => bar.kind))).toEqual([
      ["job", "job", "job"],
      ["study", "study"],
    ]);
    const current = lanes[0].find((bar) => bar.current);
    expect(current?.label).toBe("Platform Engineer");
    expect(current?.anchorId).toBe("exp-0");
    expect(current?.range).toBe("2025 – present");
  });

  it("places bars by month as a percentage of the range", () => {
    const timeline = buildTimeline(
      profileWith([job({ startDate: "2020-01", endDate: "2020-12" }), job({ startDate: "2021-01", endDate: "2021-12" })]),
      DEC_2026,
    );
    const [first, second] = timeline?.lanes[0] ?? [];
    expect(timeline?.startYear).toBe(2020);
    expect(timeline?.endYear).toBe(2022);
    expect(first.startPct).toBe(0);
    expect(first.widthPct).toBe(50);
    expect(second.startPct).toBe(50);
  });

  it("moves overlapping jobs to another lane", () => {
    const timeline = buildTimeline(
      profileWith([
        job({ startDate: "2020-01", endDate: "2022-12" }),
        job({ startDate: "2021-06", endDate: "2021-09" }),
      ]),
      DEC_2026,
    );
    expect(timeline?.lanes).toHaveLength(2);
  });

  it("skips entries with no start date and returns null when nothing is left", () => {
    expect(buildTimeline(profileWith([job({ endDate: "2020-01" })]), DEC_2026)).toBeNull();
  });
});

describe("careerSummary", () => {
  it("summarises the sample profile", () => {
    expect(careerSummary(sample, DEC_2026)).toBe("4 years 7 months across 2 companies");
  });

  it("counts companies case-insensitively and uses the singular", () => {
    const profile = profileWith([
      job({ company: "Acme", startDate: "2024-01", endDate: "2024-12" }),
      job({ company: "acme ", startDate: "2025-01", isCurrent: true }),
    ]);
    expect(careerSummary(profile, DEC_2026)).toBe("3 years across 1 company");
  });

  it("returns null with no dated jobs", () => {
    expect(careerSummary(profileWith([]), DEC_2026)).toBeNull();
  });
});
