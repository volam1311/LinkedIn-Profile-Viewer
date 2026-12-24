const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type Edge = "start" | "end";

export function toMonthIndex(value: string | null, edge: Edge): number | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  if (match[2] === undefined) return year * 12 + (edge === "start" ? 0 : 11);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return year * 12 + month - 1;
}

export function monthIndexOf(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

export function formatDate(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value);
  if (!match) return null;
  if (match[2] === undefined) return match[1];
  const name = MONTH_NAMES[Number(match[2]) - 1];
  return name ? `${name} ${match[1]}` : match[1];
}

export function formatRange(start: string | null, end: string | null, isCurrent: boolean): string {
  const from = formatDate(start);
  const to = isCurrent ? "present" : formatDate(end);
  if (from && to) return from === to ? from : `${from} – ${to}`;
  return from ?? to ?? "";
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function formatDuration(months: number): string {
  if (months < 1) return "";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(plural(years, "year"));
  if (rest > 0) parts.push(plural(rest, "month"));
  return parts.join(" ");
}

export function spanMonths(
  start: string | null,
  end: string | null,
  isCurrent: boolean,
  nowIndex: number,
): number | null {
  const from = toMonthIndex(start, "start");
  if (from === null) return null;
  const to = isCurrent ? nowIndex : toMonthIndex(end, "end");
  if (to === null || to < from) return null;
  return to - from + 1;
}
