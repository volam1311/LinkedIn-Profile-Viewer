import { parseLinkedInUrl } from "../../../lib/linkedin-url";
import { INVALID_URL_MESSAGES } from "../../../lib/linkedin-url-messages";
import { PROVIDER_ERRORS } from "../../../lib/profile-error-messages";
import { getProvider } from "../../../lib/providers";
import { ProviderError } from "../../../lib/providers/types";

export const maxDuration = 60;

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
