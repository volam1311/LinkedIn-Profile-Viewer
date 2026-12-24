function Block({ className }: { className: string }) {
  return <div className={`rounded bg-line motion-safe:animate-pulse ${className}`} />;
}

export function ProfileSkeleton() {
  return (
    <div>
      <div className="bg-band">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-8">
          <h1 className="sr-only">Loading profile</h1>
          <p role="status" className="mb-6 text-sm font-semibold text-ink">
            Loading profile. This can take up to a minute.
          </p>
          <div aria-hidden="true" className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Block className="h-20 w-20 shrink-0 rounded-full sm:h-28 sm:w-28" />
            <div className="flex flex-1 flex-col gap-3">
              <Block className="h-10 w-3/4 max-w-sm" />
              <Block className="h-5 w-full max-w-lg" />
              <Block className="h-4 w-40" />
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex flex-col gap-4">
          <Block className="h-7 w-32" />
          <Block className="h-4 w-full" />
          <Block className="h-4 w-5/6" />
          <Block className="mt-6 h-7 w-40" />
          <Block className="h-16 w-full" />
          <Block className="h-16 w-full" />
        </div>
        <div className="flex flex-col gap-3">
          <Block className="h-6 w-20" />
          <Block className="h-4 w-full" />
          <Block className="h-4 w-full" />
          <Block className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}
