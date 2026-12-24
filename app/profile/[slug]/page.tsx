import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProfileError } from "../../../components/profile/profile-error";
import { ProfileSkeleton } from "../../../components/profile/profile-skeleton";
import { ProfileView } from "../../../components/profile/profile-view";
import { ProfileSearchForm } from "../../../components/profile-search-form";
import { SiteHeader } from "../../../components/site-header";
import { parseLinkedInUrl } from "../../../lib/linkedin-url";
import { PROVIDER_ERRORS } from "../../../lib/profile-error-messages";
import type { Profile } from "../../../lib/profile/types";
import { getProvider } from "../../../lib/providers";
import { ProviderError } from "../../../lib/providers/types";

export const maxDuration = 60;

type Params = Promise<{ slug: string }>;

function parseSlug(slug: string) {
  return parseLinkedInUrl(`linkedin.com/in/${slug}`);
}

function displayUrl(slug: string): string {
  const parsed = parseSlug(slug);
  return parsed.ok ? `linkedin.com/in/${parsed.slug}` : "";
}

export async function generateMetadata({ params }: PageProps<"/profile/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: displayUrl(slug) || "Profile" };
}

async function HeaderSearch({ params }: { params: Params }) {
  const { slug } = await params;
  return <ProfileSearchForm variant="compact" defaultValue={displayUrl(slug)} />;
}

async function ProfileContent({ params }: { params: Params }) {
  const { slug } = await params;
  const parsed = parseSlug(slug);
  if (!parsed.ok) notFound();

  let profile: Profile;
  try {
    profile = await getProvider().getProfile({ slug: parsed.slug, url: parsed.url });
  } catch (error) {
    if (error instanceof ProviderError) {
      const title = error.code === "not_found" ? "Profile not found" : "Couldn't load this profile";
      return <ProfileError title={title} message={PROVIDER_ERRORS[error.code].message} />;
    }
    throw error;
  }

  await io();
  return <ProfileView profile={profile} now={new Date()} />;
}

export default function ProfilePage({ params }: PageProps<"/profile/[slug]">) {
  return (
    <>
      <div className="bg-band">
        <SiteHeader
          search={
            <Suspense fallback={<ProfileSearchForm variant="compact" />}>
              <HeaderSearch params={params} />
            </Suspense>
          }
        />
      </div>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent params={params} />
      </Suspense>
    </>
  );
}
