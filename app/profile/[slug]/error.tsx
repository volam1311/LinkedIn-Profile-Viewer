"use client";

import { useEffect } from "react";
import { ProfileError } from "../../../components/profile/profile-error";

export default function ProfileErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ProfileError
      title="Something went wrong"
      message="Something went wrong on our side. Please try again."
      action={
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          Try again
        </button>
      }
    />
  );
}
