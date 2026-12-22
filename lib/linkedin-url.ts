export type ParseResult =
  | { ok: true; slug: string; url: string }
  | { ok: false; reason: "empty" | "invalid_url" | "not_linkedin" | "not_profile" };

const PROFILE_BASE = "https://www.linkedin.com/in/";

export function parseLinkedInUrl(input: string): ParseResult {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: false, reason: "empty" };

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { ok: false, reason: "invalid_url" };
  }

  const host = parsed.hostname;
  if (host !== "linkedin.com" && !host.endsWith(".linkedin.com")) {
    return { ok: false, reason: "not_linkedin" };
  }

  const [first, rawSlug] = parsed.pathname.split("/").filter(Boolean);
  if (first !== "in" || !rawSlug) return { ok: false, reason: "not_profile" };

  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug).toLowerCase();
  } catch {
    return { ok: false, reason: "invalid_url" };
  }

  return { ok: true, slug, url: PROFILE_BASE + encodeURIComponent(slug) };
}
