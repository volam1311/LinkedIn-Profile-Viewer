import type { Education, Experience, Profile } from "../profile/types";
import type { ApifyDate, ApifyEducation, ApifyExperience, ApifyProfile } from "./apify-schema";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function orNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function toDate(date: ApifyDate): string | null {
  if (date?.year == null) return null;
  const year = String(date.year);
  const index = MONTHS.indexOf((date.month ?? "").trim().slice(0, 3).toLowerCase());
  return index === -1 ? year : `${year}-${String(index + 1).padStart(2, "0")}`;
}

function isPresent(date: ApifyDate): boolean {
  return date?.text?.trim().toLowerCase() === "present";
}

function mapExperience(item: ApifyExperience): Experience {
  const isCurrent = isPresent(item.endDate);
  return {
    title: orNull(item.position),
    company: orNull(item.companyName),
    companyUrl: orNull(item.companyLinkedinUrl),
    startDate: toDate(item.startDate),
    endDate: isCurrent ? null : toDate(item.endDate),
    isCurrent,
    location: orNull(item.location),
    description: orNull(item.description),
  };
}

function mapEducation(item: ApifyEducation): Education {
  return {
    school: orNull(item.schoolName),
    degree: orNull(item.degree),
    field: orNull(item.fieldOfStudy),
    startDate: toDate(item.startDate),
    endDate: toDate(item.endDate),
  };
}

export function mapApifyProfile(item: ApifyProfile): Profile {
  const name = [item.firstName, item.lastName].map(orNull).filter(Boolean).join(" ");
  return {
    slug: item.publicIdentifier.trim().toLowerCase(),
    linkedinUrl: item.linkedinUrl,
    name: name || null,
    headline: orNull(item.headline),
    photoUrl: orNull(item.photo) ?? orNull(item.profilePicture?.url),
    location: orNull(item.location?.linkedinText),
    about: orNull(item.about),
    experience: (item.experience ?? []).map(mapExperience),
    education: (item.education ?? []).map(mapEducation),
    skills: (item.skills ?? []).map((s) => orNull(s.name)).filter((s): s is string => s !== null),
  };
}
