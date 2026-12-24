import { formatDuration, toMonthIndex } from "./dates";
import type { Profile } from "./types";

export type TimelineBar = {
  kind: "job" | "study";
  label: string;
  sub: string | null;
  range: string;
  startPct: number;
  widthPct: number;
  current: boolean;
  anchorId: string;
};

export type Timeline = {
  startYear: number;
  endYear: number;
  ticks: { year: number; pct: number }[];
  lanes: TimelineBar[][];
};

type Span = {
  kind: TimelineBar["kind"];
  label: string;
  sub: string | null;
  from: number;
  to: number;
  current: boolean;
  anchorId: string;
};

function yearRange(from: number, to: number, current: boolean): string {
  const a = Math.floor(from / 12);
  const b = Math.floor(to / 12);
  if (current) return `${a} – present`;
  return a === b ? String(a) : `${a} – ${b}`;
}

function collectSpans(profile: Profile, nowIndex: number): Span[] {
  const spans: Span[] = [];
  profile.experience.forEach((job, index) => {
    const from = toMonthIndex(job.startDate, "start");
    if (from === null) return;
    const to = job.isCurrent ? nowIndex : (toMonthIndex(job.endDate, "end") ?? from);
    spans.push({
      kind: "job",
      label: job.title ?? job.company ?? "Role",
      sub: job.title ? job.company : null,
      from,
      to: Math.max(from, to),
      current: job.isCurrent,
      anchorId: `exp-${index}`,
    });
  });
  profile.education.forEach((study, index) => {
    const from = toMonthIndex(study.startDate, "start");
    if (from === null) return;
    const to = toMonthIndex(study.endDate, "end") ?? from;
    const label = [study.degree, study.field].filter(Boolean).join(" ") || study.school || "Study";
    spans.push({
      kind: "study",
      label,
      sub: null,
      from,
      to: Math.max(from, to),
      current: false,
      anchorId: `edu-${index}`,
    });
  });
  return spans;
}

function packLanes(spans: Span[]): Span[][] {
  const lanes: Span[][] = [];
  for (const span of [...spans].sort((a, b) => a.from - b.from)) {
    const lane = lanes.find((l) => l[l.length - 1].to < span.from);
    if (lane) lane.push(span);
    else lanes.push([span]);
  }
  return lanes;
}

export function buildTimeline(profile: Profile, nowIndex: number): Timeline | null {
  const spans = collectSpans(profile, nowIndex);
  if (spans.length === 0) return null;

  const startYear = Math.floor(Math.min(...spans.map((s) => s.from)) / 12);
  const endYear = Math.floor(Math.max(...spans.map((s) => s.to)) / 12) + 1;
  const total = (endYear - startYear) * 12;
  const pct = (month: number) => ((month - startYear * 12) / total) * 100;

  const ticks: Timeline["ticks"] = [];
  for (let year = startYear; year < endYear; year += 2) ticks.push({ year, pct: pct(year * 12) });

  const toBar = (span: Span): TimelineBar => ({
    kind: span.kind,
    label: span.label,
    sub: span.sub,
    range: yearRange(span.from, span.to, span.current),
    startPct: pct(span.from),
    widthPct: ((span.to - span.from + 1) / total) * 100,
    current: span.current,
    anchorId: span.anchorId,
  });

  const lanes = [
    ...packLanes(spans.filter((s) => s.kind === "job")),
    ...packLanes(spans.filter((s) => s.kind === "study")),
  ].map((lane) => lane.map(toBar));

  return { startYear, endYear, ticks, lanes };
}

export function careerSummary(profile: Profile, nowIndex: number): string | null {
  const jobs = collectSpans(profile, nowIndex).filter((s) => s.kind === "job");
  if (jobs.length === 0) return null;
  const from = Math.min(...jobs.map((s) => s.from));
  const to = Math.max(...jobs.map((s) => s.to));
  const duration = formatDuration(to - from + 1);

  const companies = new Set(
    profile.experience.map((job) => job.company?.trim().toLowerCase()).filter((c): c is string => !!c),
  );
  if (companies.size === 0) return duration;
  return `${duration} across ${companies.size} ${companies.size === 1 ? "company" : "companies"}`;
}
