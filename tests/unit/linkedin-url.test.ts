import { describe, expect, it } from "vitest";
import { parseLinkedInUrl } from "../../lib/linkedin-url";

describe("parseLinkedInUrl", () => {
  it.each([
    ["https://www.linkedin.com/in/jane-doe", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["linkedin.com/in/jane-doe", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["  https://www.linkedin.com/in/jane-doe/  ", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["https://vn.linkedin.com/in/jane-doe", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["https://www.linkedin.com/in/jane-doe?utm_source=share", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["https://www.linkedin.com/in/Jane-Doe", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["https://www.linkedin.com/in/jane-doe/details/skills", "jane-doe", "https://www.linkedin.com/in/jane-doe"],
    ["https://www.linkedin.com/in/nguy%E1%BB%85n-an", "nguyễn-an", "https://www.linkedin.com/in/nguy%E1%BB%85n-an"],
  ])("accepts %j", (input, slug, url) => {
    expect(parseLinkedInUrl(input)).toEqual({ ok: true, slug, url });
  });

  it.each([
    ["", "empty"],
    ["not a url", "invalid_url"],
    ["https://www.linkedin.com/in/%E0%A4%A", "invalid_url"],
    ["https://example.com/in/jane-doe", "not_linkedin"],
    ["https://linkedin.com.evil.com/in/jane-doe", "not_linkedin"],
    ["https://evil-linkedin.com/in/jane-doe", "not_linkedin"],
    ["https://www.linkedin.com/company/qut", "not_profile"],
    ["https://www.linkedin.com/in/", "not_profile"],
  ])("rejects %j as %s", (input, reason) => {
    expect(parseLinkedInUrl(input)).toEqual({ ok: false, reason });
  });
});
