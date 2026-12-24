import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import notFound from "../fixtures/apify-not-found.json";
import fixture from "../fixtures/apify-profile.json";
import { GET } from "../../app/api/profile/route";

const TOKEN = "test-token-123";
const PROFILE_URL = "https://www.linkedin.com/in/Avery-Quill/";
const RAW_APIFY_MESSAGE = "internal kaboom 7f3a at worker-42";

const fetchMock = vi.fn<typeof fetch>();

function respond(body: unknown, status = 200) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  fetchMock.mockResolvedValueOnce(new Response(text, { status }));
}

function callRoute(url?: string): Promise<Response> {
  const requestUrl = new URL("http://localhost/api/profile");
  if (url !== undefined) requestUrl.searchParams.set("url", url);
  return GET(new Request(requestUrl));
}

async function expectError(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  const text = await response.text();
  const body = JSON.parse(text);
  expect(Object.keys(body)).toEqual(["error"]);
  expect(Object.keys(body.error).sort()).toEqual(["code", "message"]);
  expect(body.error.code).toBe(code);
  expect(typeof body.error.message).toBe("string");
  expect(body.error.message.length).toBeGreaterThan(0);
  expect(text).not.toContain(TOKEN);
  expect(text.toLowerCase()).not.toContain("stack");
  expect(text.toLowerCase()).not.toContain("apify");
  return text;
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("APIFY_API", TOKEN);
  vi.stubEnv("PROFILE_PROVIDER", "apify");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("GET /api/profile", () => {
  it("returns 200 with the mapped profile", async () => {
    respond(fixture);
    const response = await callRoute(PROFILE_URL);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(Object.keys(body)).toEqual(["profile"]);
    expect(body.profile.slug).toBe("avery-quill");
    expect(body.profile.name).toBe("Avery Quill");
    expect(body.profile.linkedinUrl).toBe("https://www.linkedin.com/in/avery-quill");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sent = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(sent.queries).toEqual(["https://www.linkedin.com/in/avery-quill"]);
  });

  it("returns 400 invalid_url for a non-LinkedIn URL without calling fetch", async () => {
    const response = await callRoute("https://example.com/foo");
    await expectError(response, 400, "invalid_url");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 invalid_url when the url param is missing without calling fetch", async () => {
    const response = await callRoute();
    await expectError(response, 400, "invalid_url");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 404 not_found when the profile does not exist", async () => {
    respond(notFound);
    await expectError(await callRoute(PROFILE_URL), 404, "not_found");
  });

  it("returns 502 source_error on an Apify 500 without leaking its message", async () => {
    respond({ error: { type: "internal-error", message: RAW_APIFY_MESSAGE } }, 500);
    const text = await expectError(await callRoute(PROFILE_URL), 502, "source_error");
    expect(text).not.toContain(RAW_APIFY_MESSAGE);
  });

  it("returns 504 timeout when the upstream request is aborted", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          );
        }),
    );
    const pending = callRoute(PROFILE_URL);
    await vi.advanceTimersByTimeAsync(55_000);
    await expectError(await pending, 504, "timeout");
  });

  it("returns 503 quota_exceeded when Apify reports no quota", async () => {
    respond({ error: { type: "not-enough-usage-to-run-paid-actor", message: RAW_APIFY_MESSAGE } }, 402);
    const text = await expectError(await callRoute(PROFILE_URL), 503, "quota_exceeded");
    expect(text).not.toContain(RAW_APIFY_MESSAGE);
  });

  it("returns 502 invalid_response for a malformed body", async () => {
    respond("<html>not json</html>");
    await expectError(await callRoute(PROFILE_URL), 502, "invalid_response");
  });

  it.each([
    ["test-not-found", 404, "not_found"],
    ["test-timeout", 504, "timeout"],
    ["test-quota", 503, "quota_exceeded"],
    ["test-error", 502, "source_error"],
  ])("returns the fixture error for %s", async (slug, status, code) => {
    vi.stubEnv("PROFILE_PROVIDER", "fixture");
    await expectError(await callRoute(`https://www.linkedin.com/in/${slug}`), status, code);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
