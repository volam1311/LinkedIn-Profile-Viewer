"use client";

import Image from "next/image";
import { useState } from "react";
import { initials } from "../../lib/profile/format";
import type { Profile } from "../../lib/profile/types";
import { CopyLinkButton } from "./CopyLinkButton";

const AVATAR_SIZE = 112;

function Avatar({ name, photoUrl }: { name: string | null; photoUrl: string | null }) {
  const [failed, setFailed] = useState(false);
  const circle = "h-20 w-20 shrink-0 rounded-full sm:h-28 sm:w-28";

  if (photoUrl && !failed) {
    return (
      <Image
        src={photoUrl}
        alt={name ? `Photo of ${name}` : "Profile photo"}
        width={AVATAR_SIZE}
        height={AVATAR_SIZE}
        unoptimized
        onError={() => setFailed(true)}
        className={`${circle} bg-avatar object-cover`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${circle} flex items-center justify-center bg-avatar text-2xl font-semibold text-avatar-ink sm:text-4xl`}
    >
      {initials(name)}
    </div>
  );
}

export function ProfileHeader({ profile }: { profile: Profile }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <Avatar name={profile.name} photoUrl={profile.photoUrl} />
      <div className="min-w-0 flex-1">
        <h1 className="text-4xl font-bold tracking-tight text-ink [overflow-wrap:anywhere] sm:text-5xl">
          {profile.name ?? profile.slug}
        </h1>
        {profile.headline ? (
          <p className="mt-3 max-w-xl text-lg text-ink [overflow-wrap:anywhere]">{profile.headline}</p>
        ) : null}
        {profile.location ? (
          <p className="mt-2 text-sm text-muted [overflow-wrap:anywhere]">{profile.location}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:self-end">
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-accent px-3 py-2 text-sm font-semibold text-accent-ink"
        >
          Open on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <CopyLinkButton />
      </div>
    </div>
  );
}
