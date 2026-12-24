import "server-only";
import { mapApifyProfile } from "./apify-mapper";
import { apifyProfileSchema } from "./apify-schema";
import { ProviderError, type ProfileProvider, type ProviderErrorCode } from "./types";

const ENDPOINT =
  "https://api.apify.com/v2/actors/harvestapi~linkedin-profile-scraper/run-sync-get-dataset-items";
const PROFILE_SCRAPER_MODE = "Profile details no email ($4 per 1k)";
const RUN_TIMEOUT_SECONDS = 60;
const MAX_TOTAL_CHARGE_USD = 0.02;
const REQUEST_TIMEOUT_MS = 55_000;

const TIMEOUT_STATUSES = new Set([408]);
const QUOTA_STATUSES = new Set([402, 429]);
const TIMEOUT_TYPES = new Set(["run-timeout-exceeded"]);
const QUOTA_TYPES = new Set(["not-enough-usage-to-run-paid-actor"]);

function fail(code: ProviderErrorCode, message: string, details?: Record<string, unknown>, cause?: unknown): never {
  console.error(`[apify] ${code}: ${message}`, details ?? {});
  throw new ProviderError(code, message, { cause });
}

function errorType(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const error = (body as { error?: unknown }).error;
  if (typeof error !== "object" || error === null) return undefined;
  const type = (error as { type?: unknown }).type;
  return typeof type === "string" ? type : undefined;
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

function buildUrl(): string {
  const url = new URL(ENDPOINT);
  url.searchParams.set("timeout", String(RUN_TIMEOUT_SECONDS));
  url.searchParams.set("maxTotalChargeUsd", String(MAX_TOTAL_CHARGE_USD));
  return url.toString();
}

async function send(token: string, profileUrl: string): Promise<{ status: number; ok: boolean; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(buildUrl(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ profileScraperMode: PROFILE_SCRAPER_MODE, queries: [profileUrl] }),
      signal: controller.signal,
    });
    return { status: response.status, ok: response.ok, text: await response.text() };
  } catch (cause) {
    if (controller.signal.aborted) {
      fail("timeout", `request aborted after ${REQUEST_TIMEOUT_MS}ms`, undefined, cause);
    }
    fail("source_error", "network failure", undefined, cause);
  } finally {
    clearTimeout(timer);
  }
}

export const apifyProvider: ProfileProvider = {
  async getProfile({ url }) {
    const token = process.env.APIFY_API;
    if (!token) fail("source_error", "APIFY_API is not set");

    const { status, ok, text } = await send(token, url);
    const parsed = parseJson(text);
    const type = parsed.ok ? errorType(parsed.value) : undefined;

    if (TIMEOUT_STATUSES.has(status) || (type && TIMEOUT_TYPES.has(type))) {
      fail("timeout", "actor run timed out", { status, type });
    }
    if (QUOTA_STATUSES.has(status) || (type && QUOTA_TYPES.has(type))) {
      fail("quota_exceeded", "Apify quota exceeded", { status, type });
    }
    if (!ok) fail("source_error", "unexpected HTTP status", { status, type });

    if (!parsed.ok) fail("invalid_response", "body is not JSON", { status });
    if (!Array.isArray(parsed.value)) fail("invalid_response", "body is not an array", { status });
    if (parsed.value.length === 0) fail("source_error", "empty dataset", { status });

    const item: unknown = parsed.value[0];
    const record = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    if (record.status === 404) fail("not_found", "profile not found");
    if (record.error) fail("source_error", "item reported an error", { itemStatus: record.status });

    const result = apifyProfileSchema.safeParse(item);
    if (!result.success) {
      fail("invalid_response", "item failed schema validation", {
        issues: result.error.issues.map((i) => i.path.join(".")),
      });
    }
    return mapApifyProfile(result.data);
  },
};
