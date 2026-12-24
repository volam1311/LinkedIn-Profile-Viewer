import type { Profile } from "../profile/types";

export type ProfileTarget = { slug: string; url: string };

export interface ProfileProvider {
  getProfile(target: ProfileTarget): Promise<Profile>;
}

export type ProviderErrorCode =
  | "not_found"
  | "timeout"
  | "quota_exceeded"
  | "source_error"
  | "invalid_response";

export class ProviderError extends Error {
  readonly code: ProviderErrorCode;

  constructor(code: ProviderErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ProviderError";
    this.code = code;
  }
}
