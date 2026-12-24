import fixture from "../../tests/fixtures/apify-profile.json";
import { mapApifyProfile } from "./apify-mapper";
import { apifyProfileSchema } from "./apify-schema";
import type { ProfileProvider } from "./types";

export const fixtureProvider: ProfileProvider = {
  async getProfile() {
    return mapApifyProfile(apifyProfileSchema.parse(fixture[0]));
  },
};
