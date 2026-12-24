"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { parseLinkedInUrl } from "../lib/linkedin-url";
import { INVALID_URL_MESSAGES, profilePath } from "../lib/linkedin-url-messages";

type Props = {
  variant: "hero" | "compact";
  defaultValue?: string;
  hintId?: string;
};

export function ProfileSearchForm({ variant, defaultValue = "", hintId }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputId = useId();
  const errorId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const value = inputRef.current?.value ?? "";
    const parsed = parseLinkedInUrl(value);
    if (!parsed.ok) {
      setError(INVALID_URL_MESSAGES[parsed.reason]);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    startTransition(() => {
      router.push(profilePath(parsed.slug));
    });
  }

  const describedBy = [error ? errorId : null, hintId].filter(Boolean).join(" ") || undefined;
  const hero = variant === "hero";

  return (
    <form noValidate onSubmit={handleSubmit} className="min-w-0">
      <label
        htmlFor={inputId}
        className={hero ? "mb-2 block text-base font-medium text-ink" : "sr-only"}
      >
        LinkedIn profile link
      </label>
      <div className={hero ? "flex flex-col gap-3 sm:flex-row" : "flex gap-2"}>
        <input
          ref={inputRef}
          id={inputId}
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={defaultValue}
          placeholder="linkedin.com/in/username"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={() => error && setError(null)}
          className={`min-w-0 rounded-md border-2 bg-field text-field-ink placeholder:text-field-placeholder ${
            error ? "border-danger" : "border-field-border"
          } ${hero ? "h-14 flex-1 px-4 text-lg" : "h-9 w-full px-3 text-sm md:w-72"}`}
        />
        <button
          type="submit"
          disabled={isPending}
          className={`shrink-0 rounded-md font-semibold transition-colors disabled:cursor-wait disabled:opacity-70 ${
            hero
              ? "h-14 bg-accent px-7 text-lg text-accent-ink hover:bg-accent-hover"
              : "h-9 bg-solid px-3 text-sm text-solid-ink hover:opacity-90"
          }`}
        >
          {isPending ? "Opening…" : "View profile"}
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className={`mt-2 font-medium text-danger ${hero ? "text-base" : "text-sm"}`}>
          {error}
        </p>
      ) : null}
    </form>
  );
}
