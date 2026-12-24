import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { UrlSearchForm } from "./UrlSearchForm";

export function TopBar() {
  return (
    <header className="bg-band">
      <div className="mx-auto flex max-w-5xl flex-wrap items-start gap-x-6 gap-y-3 px-4 py-4 sm:px-8">
        <Link href="/" className="py-1.5 font-semibold text-ink">
          Profile viewer
        </Link>
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-end gap-3">
          <UrlSearchForm />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
