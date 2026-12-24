import { initials } from "../../lib/profile/initials";
import type { Profile } from "../../lib/profile/types";
import { CopyLinkButton } from "./copy-link-button";
import { ProfileAvatar } from "./profile-avatar";

export function ProfileHero({ profile }: { profile: Profile }) {
  const name = profile.name ?? profile.slug;

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <ProfileAvatar photoUrl={profile.photoUrl} name={name} fallback={initials(profile.name, profile.slug)} />
      <div className="min-w-0 flex-1">
        <h1 className="text-4xl leading-tight font-bold tracking-tight break-words text-ink sm:text-6xl">
          {name}
        </h1>
        {profile.headline ? (
          <p className="mt-2 max-w-2xl text-lg break-words text-ink">{profile.headline}</p>
        ) : null}
        {profile.location ? <p className="mt-2 text-sm text-muted">{profile.location}</p> : null}
      </div>
      <div className="flex flex-wrap gap-3 sm:self-end">
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Open on LinkedIn
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <CopyLinkButton />
      </div>
    </div>
  );
}
