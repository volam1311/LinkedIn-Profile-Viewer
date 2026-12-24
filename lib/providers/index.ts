import { apifyProvider } from "./apify";
import { fixtureProvider } from "./fixture";
import type { ProfileProvider } from "./types";

export function getProvider(): ProfileProvider {
  return process.env.PROFILE_PROVIDER === "fixture" ? fixtureProvider : apifyProvider;
}
