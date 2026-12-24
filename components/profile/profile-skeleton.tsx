import { SiteFooter } from "../site-footer";

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-ink/10 motion-reduce:animate-none ${className}`} />;
}

export function ProfileSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-1 flex-col">
      <p role="status" className="sr-only">
        Loading profile…
      </p>
      <div className="bg-band">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-4 pb-10 sm:flex-row sm:px-8">
          <Block className="size-24 shrink-0 rounded-full sm:size-28" />
          <div className="flex-1 space-y-3">
            <Block className="h-12 w-3/4 max-w-md" />
            <Block className="h-5 w-full max-w-xl" />
            <Block className="h-4 w-40" />
          </div>
        </div>
      </div>
      <div className="flex-1 bg-surface">
        <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-12 sm:px-8">
          <Block className="h-7 w-32" />
          <Block className="h-4 w-full max-w-prose" />
          <Block className="h-4 w-5/6 max-w-prose" />
        </div>
        <SiteFooter />
      </div>
    </div>
  );
}
