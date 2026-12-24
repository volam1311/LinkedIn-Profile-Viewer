import type { ParseResult } from "./linkedin-url";

export type InvalidReason = Extract<ParseResult, { ok: false }>["reason"];

export const INVALID_URL_MESSAGES: Record<InvalidReason, string> = {
  empty: "Paste a LinkedIn profile URL, like https://www.linkedin.com/in/username.",
  invalid_url: "That doesn't look like a valid URL. Check it and try again.",
  not_linkedin: "That isn't a LinkedIn link. Paste a URL from linkedin.com.",
  not_profile:
    "That LinkedIn link isn't a profile. Profile URLs look like https://www.linkedin.com/in/username.",
};

export function profilePath(slug: string): string {
  return `/profile/${encodeURIComponent(slug)}`;
}
