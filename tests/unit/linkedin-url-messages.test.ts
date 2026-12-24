import { describe, expect, it } from "vitest";
import { parseLinkedInUrl } from "../../lib/linkedin-url";
import { INVALID_URL_MESSAGES, profilePath } from "../../lib/linkedin-url-messages";

describe("INVALID_URL_MESSAGES", () => {
  it.each(["", "not a url", "https://example.com/in/x", "https://www.linkedin.com/company/x"])(
    "has a plain message for the reason %j is rejected with",
    (input) => {
      const result = parseLinkedInUrl(input);
      if (result.ok) throw new Error("expected rejection");
      expect(INVALID_URL_MESSAGES[result.reason]).toMatch(/\S/);
    },
  );

  it("uses a different message for each reason", () => {
    const messages = Object.values(INVALID_URL_MESSAGES);
    expect(new Set(messages).size).toBe(messages.length);
  });
});

describe("profilePath", () => {
  it.each([
    ["jane-doe", "/profile/jane-doe"],
    ["nguyễn-an", "/profile/nguy%E1%BB%85n-an"],
    ["a/b?c#d", "/profile/a%2Fb%3Fc%23d"],
  ])("encodes %j", (slug, path) => {
    expect(profilePath(slug)).toBe(path);
  });
});
