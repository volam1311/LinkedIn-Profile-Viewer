import Link from "next/link";
import { ProfileSearchForm } from "../components/profile-search-form";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { TimelineDecoration } from "../components/timeline-decoration";
import { profilePath } from "../lib/linkedin-url-messages";

const SAMPLE_SLUG = "avery-quill";
const HINT_ID = "search-hint";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-10 pb-10 sm:px-8 sm:pt-20">
        <h1 className="max-w-4xl text-5xl leading-[1.02] font-bold tracking-tight break-words text-ink sm:text-7xl lg:text-8xl">
          See a whole career from one link
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">
          Paste a LinkedIn profile link to see that person&apos;s public profile on one page.
        </p>
        <div className="mt-10 max-w-3xl">
          <ProfileSearchForm variant="hero" hintId={HINT_ID} />
          <p id={HINT_ID} className="mt-4 text-base text-muted">
            Shows only what the profile makes public. No profile to hand?{" "}
            <Link
              href={profilePath(SAMPLE_SLUG)}
              className="rounded-sm font-semibold text-ink underline underline-offset-4"
            >
              Open the sample profile
            </Link>
          </p>
        </div>
        <div className="mt-auto pt-16">
          <TimelineDecoration />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
