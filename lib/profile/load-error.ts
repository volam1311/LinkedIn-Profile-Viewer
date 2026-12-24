export type LoadErrorKind = "invalid_url" | "not_found" | "timeout" | "quota" | "source_error";

const CODE_TO_KIND: Record<string, LoadErrorKind> = {
  invalid_url: "invalid_url",
  not_found: "not_found",
  timeout: "timeout",
  quota_exceeded: "quota",
  source_error: "source_error",
  invalid_response: "source_error",
  internal_error: "source_error",
};

const STATUS_TO_KIND: Record<number, LoadErrorKind> = {
  400: "invalid_url",
  404: "not_found",
  408: "timeout",
  504: "timeout",
  429: "quota",
  503: "quota",
};

function codeOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("error" in body)) return null;
  const error = (body as { error: unknown }).error;
  if (typeof error !== "object" || error === null || !("code" in error)) return null;
  const code = (error as { code: unknown }).code;
  return typeof code === "string" ? code : null;
}

export function toErrorKind(status: number | null, body: unknown): LoadErrorKind {
  const code = codeOf(body);
  if (code && CODE_TO_KIND[code]) return CODE_TO_KIND[code];
  if (status !== null && STATUS_TO_KIND[status]) return STATUS_TO_KIND[status];
  return "source_error";
}

export const ERROR_COPY: Record<LoadErrorKind, { title: string; message: string; canRetry: boolean }> = {
  invalid_url: {
    title: "That isn't a LinkedIn profile link",
    message: "Profile links look like linkedin.com/in/username. Check the link and search again.",
    canRetry: false,
  },
  not_found: {
    title: "Profile not found",
    message: "We couldn't find a public profile at that link. It may be private, or the link may be wrong.",
    canRetry: false,
  },
  timeout: {
    title: "Loading took too long",
    message: "The profile didn't load within a minute. This is usually temporary.",
    canRetry: true,
  },
  quota: {
    title: "The profile service is busy",
    message: "We've reached our limit for loading profiles. Please come back later.",
    canRetry: false,
  },
  source_error: {
    title: "We couldn't load this profile",
    message: "Something went wrong while fetching the profile. This is usually temporary.",
    canRetry: true,
  },
};
