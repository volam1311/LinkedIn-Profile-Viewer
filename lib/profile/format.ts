import type { Profile } from "./types";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type YearMonth = { year: number; month: number | null };

function parse(value: string | null): YearMonth | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value);
  if (!match) return null;
  const month = match[2] ? Number(match[2]) : null;
  if (month !== null && (month < 1 || month > 12)) return null;
  return { year: Number(match[1]), month };
}

export function formatMonth(value: string | null): string | null {
  const parsed = parse(value);
  if (!parsed) return null;
  return parsed.month === null ? String(parsed.year) : `${MONTH_NAMES[parsed.month - 1]} ${parsed.year}`;
}

export function formatRange(start: string | null, end: string | null, isCurrent = false): string | null {
  const parts = [formatMonth(start), isCurrent ? "Present" : formatMonth(end)].filter(
    (part): part is string => part !== null,
  );
  return parts.length > 0 ? parts.join(" – ") : null;
}

function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

export function formatDuration(
  start: string | null,
  end: string | null,
  isCurrent: boolean,
  now: Date = new Date(),
): string | null {
  const from = parse(start);
  const to = isCurrent ? { year: now.getFullYear(), month: now.getMonth() + 1 } : parse(end);
  if (!from?.month || !to?.month) return null;
  const total = (to.year - from.year) * 12 + (to.month - from.month) + 1;
  if (total < 1) return null;
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [years > 0 ? plural(years, "year") : null, months > 0 ? plural(months, "month") : null]
    .filter(Boolean)
    .join(" ");
}

export function initials(name: string | null): string {
  if (!name) return "";
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => Array.from(word)[0]?.toUpperCase() ?? "").join("");
}

export function profileSections(profile: Profile) {
  const about = profile.about?.trim() ? profile.about.trim() : null;
  const experience = profile.experience.filter(
    (item) => item.title || item.company || item.description || item.startDate || item.endDate,
  );
  const education = profile.education.filter(
    (item) => item.school || item.degree || item.field || item.startDate || item.endDate,
  );
  const skills = profile.skills.map((skill) => skill.trim()).filter(Boolean);
  return { about, experience, education, skills };
}
