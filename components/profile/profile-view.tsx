import { monthIndexOf } from "../../lib/profile/dates";
import { buildTimeline, careerSummary } from "../../lib/profile/timeline";
import type { Profile } from "../../lib/profile/types";
import { SiteFooter } from "../site-footer";
import { CareerTimeline } from "./career-timeline";
import { EducationList } from "./education-list";
import { ExperienceList } from "./experience-list";
import { ProfileHero } from "./profile-hero";
import { Section } from "./section";
import { SkillsList } from "./skills-list";

const FETCHED_FORMAT = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export function ProfileView({ profile, now }: { profile: Profile; now: Date }) {
  const nowIndex = monthIndexOf(now);
  const timeline = buildTimeline(profile, nowIndex);

  return (
    <>
      <div className="bg-band">
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-10 sm:px-8">
          <ProfileHero profile={profile} />
          {timeline ? <CareerTimeline timeline={timeline} summary={careerSummary(profile, nowIndex)} /> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col bg-surface">
        <div className="mx-auto grid w-full max-w-6xl flex-1 gap-12 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-20">
          <div className="min-w-0 space-y-14">
            {profile.about ? (
              <Section id="about-heading" title="About">
                <p className="max-w-prose whitespace-pre-line break-words text-ink">{profile.about}</p>
              </Section>
            ) : null}
            {profile.experience.length > 0 ? (
              <ExperienceList items={profile.experience} nowIndex={nowIndex} />
            ) : null}
            {profile.education.length > 0 ? <EducationList items={profile.education} /> : null}
          </div>
          {profile.skills.length > 0 ? (
            <aside className="min-w-0">
              <SkillsList skills={profile.skills} />
            </aside>
          ) : null}
        </div>
        <SiteFooter>
          Public profile data, fetched {FETCHED_FORMAT.format(now)}. Independent project, not affiliated with
          LinkedIn.
        </SiteFooter>
      </div>
    </>
  );
}
