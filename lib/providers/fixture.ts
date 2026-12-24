import fixture from "../../tests/fixtures/apify-profile.json";
import { mapApifyProfile } from "./apify-mapper";
import { apifyProfileSchema } from "./apify-schema";
import { ProviderError, type ProfileProvider, type ProviderErrorCode } from "./types";

const TEST_ERRORS: Record<string, ProviderErrorCode> = {
  "test-not-found": "not_found",
  "test-timeout": "timeout",
  "test-quota": "quota_exceeded",
  "test-error": "source_error",
};

export const fixtureProvider: ProfileProvider = {
  async getProfile(target) {
    const code = TEST_ERRORS[target.slug];
    if (code) throw new ProviderError(code, `Fixture error for ${target.slug}`);
    return mapApifyProfile(apifyProfileSchema.parse(fixture[0]));
  },
};
