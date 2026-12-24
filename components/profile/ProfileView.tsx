"use client";

import { useEffect, useState } from "react";
import { profileSections } from "../../lib/profile/format";
import { toErrorKind, type LoadErrorKind } from "../../lib/profile/load-error";
import type { Profile } from "../../lib/profile/types";
import { EducationList } from "./EducationList";
import { ExperienceList } from "./ExperienceList";
import { ProfileError } from "./ProfileError";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileSkeleton } from "./ProfileSkeleton";
import { SkillList } from "./SkillList";

type State =
  | { status: "loading" }
  | { status: "ready"; profile: Profile }
  | { status: "error"; kind: LoadErrorKind };

async function loadProfile(slug: string, signal: AbortSignal): Promise<State> {
  const linkedinUrl = `https://www.linkedin.com/in/${encodeURIComponent(slug)}`;
  let response: Response;
  try {
    response = await fetch(`/api/profile?url=${encodeURIComponent(linkedinUrl)}`, { signal });
  } catch {
    return { status: "error", kind: "source_error" };
  }
  const body: unknown = await response.json().catch(() => null);
  if (response.ok && typeof body === "object" && body !== null && "profile" in body) {
    return { status: "ready", profile: (body as { profile: Profile }).profile };
  }
  return { status: "error", kind: toErrorKind(response.status, body) };
}

export function ProfileView({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(slug, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next);
    });
    return () => controller.abort();
  }, [slug, attempt]);

  if (state.status === "loading") return <ProfileSkeleton />;

  if (state.status === "error") {
    return (
      <ProfileError
        kind={state.kind}
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((value) => value + 1);
        }}
      />
    );
  }

  const { profile } = state;
  const { about, experience, education, skills } = profileSections(profile);

  return (
    <div>
      <div className="bg-band">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-8">
          <ProfileHeader profile={profile} />
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl gap-12 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex min-w-0 flex-col gap-12">
          {about ? (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-2xl font-semibold text-ink">
                About
              </h2>
              <p className="mt-4 max-w-2xl whitespace-pre-line text-ink [overflow-wrap:anywhere]">{about}</p>
            </section>
          ) : null}
          {experience.length > 0 ? <ExperienceList items={experience} /> : null}
          {education.length > 0 ? <EducationList items={education} /> : null}
        </div>
        {skills.length > 0 ? (
          <div className="min-w-0">
            <SkillList skills={skills} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
