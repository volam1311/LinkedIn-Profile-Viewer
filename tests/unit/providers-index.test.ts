import { afterEach, describe, expect, it, vi } from "vitest";
import { apifyProvider } from "../../lib/providers/apify";
import { fixtureProvider } from "../../lib/providers/fixture";
import { getProvider } from "../../lib/providers/index";
import { ProviderError } from "../../lib/providers/types";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getProvider", () => {
  it("uses the fixture only when PROFILE_PROVIDER=fixture", () => {
    vi.stubEnv("PROFILE_PROVIDER", "fixture");
    expect(getProvider()).toBe(fixtureProvider);
  });

  it.each([undefined, "", "apify", "other"])("uses Apify when PROFILE_PROVIDER is %s", (value) => {
    if (value === undefined) vi.stubEnv("PROFILE_PROVIDER", undefined);
    else vi.stubEnv("PROFILE_PROVIDER", value);
    expect(getProvider()).toBe(apifyProvider);
  });
});

describe("fixtureProvider", () => {
  it("returns the invented profile", async () => {
    const profile = await fixtureProvider.getProfile({
      slug: "anyone",
      url: "https://www.linkedin.com/in/anyone",
    });
    expect(profile.slug).toBe("avery-quill");
  });
});

describe("fixtureProvider test slugs", () => {
  it.each([
    ["test-not-found", "not_found"],
    ["test-timeout", "timeout"],
    ["test-quota", "quota_exceeded"],
    ["test-error", "source_error"],
  ])("%s throws a %s ProviderError", async (slug, code) => {
    const result = fixtureProvider.getProfile({ slug, url: `https://www.linkedin.com/in/${slug}` });
    await expect(result).rejects.toBeInstanceOf(ProviderError);
    await expect(result).rejects.toMatchObject({ code });
  });
});
