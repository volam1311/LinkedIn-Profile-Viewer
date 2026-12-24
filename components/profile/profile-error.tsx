import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "../site-footer";

export function ProfileError({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-8 sm:py-20">
        <div role="alert" className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg text-ink">{message}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {action}
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-md border-2 border-field-border/60 px-4 text-sm font-semibold text-ink hover:bg-ink/5"
          >
            Back to search
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
