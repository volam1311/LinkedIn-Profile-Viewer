import type { ProviderErrorCode } from "./providers/types";

export const PROVIDER_ERRORS: Record<ProviderErrorCode, { status: number; message: string }> = {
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
