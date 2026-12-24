import { parseLinkedInUrl, type ParseResult } from "../../../lib/linkedin-url";
import { getProvider } from "../../../lib/providers";
import { ProviderError, type ProviderErrorCode } from "../../../lib/providers/types";

export const maxDuration = 60;

type InvalidReason = Extract<ParseResult, { ok: false }>["reason"];

const INVALID_URL_MESSAGES: Record<InvalidReason, string> = {
  empty: "Paste a LinkedIn profile URL, like https://www.linkedin.com/in/username.",
  invalid_url: "That doesn't look like a valid URL. Check it and try again.",
  not_linkedin: "That isn't a LinkedIn link. Paste a URL from linkedin.com.",
  not_profile:
    "That LinkedIn link isn't a profile. Profile URLs look like https://www.linkedin.com/in/username.",
};

const PROVIDER_ERRORS: Record<ProviderErrorCode, { status: number; message: string }> = {
  not_found: {
    status: 404,
    message: "We couldn't find that LinkedIn profile. Check the URL, or the profile may be private.",
  },
  quota_exceeded: {
    status: 503,
    message: "The profile service is busy right now. Please try again later.",
  },
  timeout: {
    status: 504,
    message: "Loading the profile took too long. Please try again.",
  },
  source_error: {
    status: 502,
    message: "We couldn't load the profile right now. Please try again.",
  },
  invalid_response: {
    status: 502,
    message: "We got an unexpected reply while loading the profile. Please try again.",
  },
};

function errorResponse(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } }, { status });
}

export async function GET(request: Request): Promise<Response> {
  const input = new URL(request.url).searchParams.get("url") ?? "";
  const parsed = parseLinkedInUrl(input);
  if (!parsed.ok) {
    return errorResponse(400, "invalid_url", INVALID_URL_MESSAGES[parsed.reason]);
  }

  try {
    const profile = await getProvider().getProfile({ slug: parsed.slug, url: parsed.url });
    return Response.json({ profile }, { status: 200 });
  } catch (error) {
    if (error instanceof ProviderError) {
      const { status, message } = PROVIDER_ERRORS[error.code];
      return errorResponse(status, error.code, message);
    }
    console.error("[api/profile] unexpected error", error);
    return errorResponse(500, "internal_error", "Something went wrong on our side. Please try again.");
  }
}
