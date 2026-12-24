"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { parseLinkedInUrl } from "../../lib/linkedin-url";

export function UrlSearchForm() {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("url") ?? "");
    const parsed = parseLinkedInUrl(value);
    if (!parsed.ok) {
      setError(
        parsed.reason === "empty"
          ? "Paste a LinkedIn profile link first."
          : "That isn't a LinkedIn profile link. They look like linkedin.com/in/username.",
      );
      return;
    }
    setError(null);
    router.push(`/profile/${encodeURIComponent(parsed.slug)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-md" noValidate>
      <label htmlFor={inputId} className="sr-only">
        LinkedIn profile link
      </label>
      <div className="flex min-w-0 gap-2">
        <input
          id={inputId}
          name="url"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="linkedin.com/in/username"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 rounded border border-field-line bg-field px-3 py-1.5 text-sm text-ink placeholder:text-muted"
        />
        <button
          type="submit"
          className="shrink-0 rounded bg-primary px-3 py-1.5 text-sm font-semibold text-primary-ink"
        >
          View profile
        </button>
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
