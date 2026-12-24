import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import notFound from "../fixtures/apify-not-found.json";
import fixture from "../fixtures/apify-profile.json";
import { apifyProvider } from "../../lib/providers/apify";
import { ProviderError, type ProviderErrorCode } from "../../lib/providers/types";

const TOKEN = "test-token-123";
const target = { slug: "avery-quill", url: "https://www.linkedin.com/in/avery-quill" };

const fetchMock = vi.fn<typeof fetch>();

function respond(body: unknown, status = 200) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  fetchMock.mockResolvedValueOnce(new Response(text, { status }));
}

async function expectCode(code: ProviderErrorCode) {
  const error = await apifyProvider.getProfile(target).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ProviderError);
  expect((error as ProviderError).code).toBe(code);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("APIFY_API", TOKEN);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("apifyProvider", () => {
  it("returns the mapped profile on success", async () => {
    respond(fixture);
    const profile = await apifyProvider.getProfile(target);
    expect(profile.slug).toBe("avery-quill");
    expect(profile.name).toBe("Avery Quill");
  });

  it("sends the token in the header, never in the URL", async () => {
    respond(fixture);
    await apifyProvider.getProfile(target);

    const [input, init] = fetchMock.mock.calls[0];
    const url = new URL(String(input));
    expect(String(input)).not.toContain(TOKEN);
    expect(url.searchParams.has("token")).toBe(false);
    expect(new Headers(init?.headers).get("Authorization")).toBe(`Bearer ${TOKEN}`);

    expect(init?.method).toBe("POST");
    expect(url.pathname).toBe(
      "/v2/actors/harvestapi~linkedin-profile-scraper/run-sync-get-dataset-items",
    );
    expect(url.searchParams.get("timeout")).toBe("60");
    expect(url.searchParams.get("maxTotalChargeUsd")).toBe("0.02");
    const body = JSON.parse(String(init?.body));
    expect(body.queries).toEqual([target.url]);
    expect(typeof body.profileScraperMode).toBe("string");
  });

  it("does not log the token", async () => {
    respond({ error: { type: "x" } }, 500);
    await expectCode("source_error");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(TOKEN);
  });

  it("is source_error with a server log when the token is missing", async () => {
    vi.stubEnv("APIFY_API", "");
    await expectCode("source_error");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("APIFY_API is not set"),
      expect.anything(),
    );
  });

  it("is timeout when our 55 second abort fires", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          );
        }),
    );
    const pending = apifyProvider.getProfile(target).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(54_999);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const error = await pending;
    expect((error as ProviderError).code).toBe("timeout");
  });

  it("is timeout on HTTP 408", async () => {
    respond({ error: { type: "other" } }, 408);
    await expectCode("timeout");
  });

  it("is timeout on error type run-timeout-exceeded", async () => {
    respond({ error: { type: "run-timeout-exceeded", message: "timed out" } }, 400);
    await expectCode("timeout");
  });

  it("is quota_exceeded on HTTP 402", async () => {
    respond({}, 402);
    await expectCode("quota_exceeded");
  });

  it("is quota_exceeded on HTTP 429", async () => {
    respond("Too many requests", 429);
    await expectCode("quota_exceeded");
  });

  it("is quota_exceeded on error type not-enough-usage-to-run-paid-actor", async () => {
    respond({ error: { type: "not-enough-usage-to-run-paid-actor" } }, 403);
    await expectCode("quota_exceeded");
  });

  it("is source_error on any other non-2xx", async () => {
    respond({ error: { type: "internal-error" } }, 500);
    await expectCode("source_error");
  });

  it("is source_error on a network failure", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expectCode("source_error");
  });

  it("is invalid_response when the body is not JSON", async () => {
    respond("<html>oops</html>");
    await expectCode("invalid_response");
  });

  it("is invalid_response when the body is not an array", async () => {
    respond({ items: [] });
    await expectCode("invalid_response");
  });

  it("is source_error on an empty array", async () => {
    respond([]);
    await expectCode("source_error");
  });

  it("is not_found when the item has status 404", async () => {
    respond(notFound);
    await expectCode("not_found");
  });

  it("is source_error when the item has any other error", async () => {
    respond([{ element: null, status: 500, error: "Something broke" }]);
    await expectCode("source_error");
  });

  it("is invalid_response when the item fails the schema", async () => {
    respond([{ ...fixture[0], publicIdentifier: 42 }]);
    await expectCode("invalid_response");
  });
});
