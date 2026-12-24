import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({ search }: { search?: ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-8 sm:py-6">
      <Link href="/" className="mr-auto rounded-sm text-lg font-semibold text-ink">
        Profile viewer
      </Link>
      {search ? <div className="order-last w-full min-w-0 md:order-none md:w-auto">{search}</div> : null}
      <ThemeToggle />
    </header>
  );
}
