import { describe, expect, it } from "vitest";
import notFound from "../fixtures/apify-not-found.json";
import fixture from "../fixtures/apify-profile.json";
import { mapApifyProfile } from "../../lib/providers/apify-mapper";
import { apifyProfileSchema } from "../../lib/providers/apify-schema";

type RawItem = Record<string, unknown>;

function rawItem(): RawItem {
  return structuredClone(fixture[0]) as RawItem;
}

function map(raw: RawItem) {
  return mapApifyProfile(apifyProfileSchema.parse(raw));
}

describe("mapApifyProfile", () => {
  it("maps a full profile", () => {
    expect(map(rawItem())).toEqual({
      slug: "avery-quill",
      linkedinUrl: "https://www.linkedin.com/in/avery-quill",
      name: "Avery Quill",
      headline: "Platform Engineer at Example Robotics",
      photoUrl: "https://media.example.com/avery.jpg",
      location: "Exampleville, Northland",
      about: "I build reliable internal platforms.",
      experience: [
        {
          title: "Platform Engineer",
          company: "Example Robotics",
          companyUrl: "https://www.linkedin.com/company/example-robotics/",
          startDate: "2025-10",
          endDate: null,
          isCurrent: true,
          location: "Exampleville, Northland",
          description: "Runs the deployment platform.",
        },
        {
          title: "Software Engineer",
          company: "Example Robotics",
          companyUrl: "https://www.linkedin.com/company/example-robotics/",
          startDate: "2023-10",
          endDate: "2025-09",
          isCurrent: false,
          location: "Exampleville, Northland",
          description: "Built telemetry services.",
        },
        {
          title: "Intern",
          company: "Sample Labs",
          companyUrl: "https://www.linkedin.com/company/sample-labs/",
          startDate: "2022-06",
          endDate: "2022-08",
          isCurrent: false,
          location: "Sampletown",
          description: null,
        },
      ],
      education: [
        {
          school: "Northland Institute of Technology",
          degree: "Bachelor of Science",
          field: "Computer Science",
          startDate: "2020-02",
          endDate: "2023-12",
        },
        {
          school: "Exampleville High School",
          degree: null,
          field: null,
          startDate: "2017",
          endDate: "2019",
        },
      ],
      skills: ["Kubernetes", "TypeScript", "Go"],
    });
  });

  it("uses skills, not topSkills", () => {
    expect(map(rawItem()).skills).not.toContain("Should Not Be Used");
  });

  it("falls back to profilePicture when photo is missing", () => {
    const raw = rawItem();
    delete raw.photo;
    expect(map(raw).photoUrl).toBe("https://media.example.com/avery-full.jpg");
  });

  it("returns null photoUrl when there is no photo", () => {
    const raw = { ...rawItem(), photo: null, profilePicture: null };
    expect(map(raw).photoUrl).toBeNull();
  });

  it.each([
    ["missing", undefined],
    ["null", null],
    ["empty", []],
  ])("returns no skills when skills is %s", (_label, skills) => {
    const raw = rawItem();
    if (skills === undefined) delete raw.skills;
    else raw.skills = skills;
    expect(map(raw).skills).toEqual([]);
  });

  it.each([
    ["missing", undefined],
    ["null", null],
    ["empty", []],
  ])("returns no experience when experience is %s", (_label, experience) => {
    const raw = rawItem();
    if (experience === undefined) delete raw.experience;
    else raw.experience = experience;
    expect(map(raw).experience).toEqual([]);
  });

  it("marks only the Present role as current", () => {
    const experience = map(rawItem()).experience;
    expect(experience.map((e) => e.isCurrent)).toEqual([true, false, false]);
    expect(experience[0].endDate).toBeNull();
  });

  it("handles missing dates", () => {
    const raw = {
      ...rawItem(),
      experience: [
        { position: "Advisor", companyName: "Nowhere Co" },
        { position: "Consultant", startDate: null, endDate: null },
        { position: "Founder", startDate: { year: 2019, text: "2019" }, endDate: { text: "Present" } },
        { position: "Odd", startDate: { month: "Smarch", year: 2018 }, endDate: {} },
      ],
      education: [{ schoolName: "Somewhere University" }],
    };
    const profile = map(raw);
    expect(profile.experience.map((e) => [e.startDate, e.endDate, e.isCurrent])).toEqual([
      [null, null, false],
      [null, null, false],
      ["2019", null, true],
      ["2018", null, false],
    ]);
    expect(profile.education[0]).toEqual({
      school: "Somewhere University",
      degree: null,
      field: null,
      startDate: null,
      endDate: null,
    });
  });

  it("keeps several roles at one company as separate entries in order", () => {
    const sameCompany = map(rawItem()).experience.filter((e) => e.company === "Example Robotics");
    expect(sameCompany.map((e) => e.title)).toEqual(["Platform Engineer", "Software Engineer"]);
  });

  it("returns null for missing optional profile fields", () => {
    const raw = rawItem();
    for (const key of ["firstName", "lastName", "headline", "about", "location"]) raw[key] = null;
    const profile = map(raw);
    expect([profile.name, profile.headline, profile.about, profile.location]).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });
});

describe("apifyProfileSchema", () => {
  it("ignores unknown fields such as moreProfiles and emails", () => {
    const parsed = apifyProfileSchema.parse({ ...rawItem(), brandNewField: { nested: true } });
    expect(parsed).not.toHaveProperty("moreProfiles");
    expect(parsed).not.toHaveProperty("emails");
    expect(parsed).not.toHaveProperty("brandNewField");
  });

  it("accepts a minimal item", () => {
    const result = apifyProfileSchema.safeParse({
      publicIdentifier: "x",
      linkedinUrl: "https://www.linkedin.com/in/x",
    });
    expect(result.success).toBe(true);
  });

  it("rejects the not-found response", () => {
    expect(apifyProfileSchema.safeParse(notFound[0]).success).toBe(false);
  });
});
