import Link from "next/link";
import { ERROR_COPY, type LoadErrorKind } from "../../lib/profile/load-error";

export function ProfileError({ kind, onRetry }: { kind: LoadErrorKind; onRetry: () => void }) {
  const copy = ERROR_COPY[kind];
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <div role="alert" className="max-w-xl rounded border border-line p-6">
        <h1 className="text-2xl font-semibold text-ink">{copy.title}</h1>
        <p className="mt-2 text-ink">{copy.message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {copy.canRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-ink"
            >
              Try again
            </button>
          ) : null}
          <Link
            href="/"
            className="rounded border border-field-line px-4 py-2 text-sm font-semibold text-ink"
          >
            Back to search
          </Link>
        </div>
      </div>
    </div>
  );
}
