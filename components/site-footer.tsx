import type { ReactNode } from "react";

export function SiteFooter({ children }: { children?: ReactNode }) {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-8">
      <div className="border-t border-line pt-4 text-sm text-muted">
        {children ?? "Independent project, not affiliated with LinkedIn"}
      </div>
    </footer>
  );
}
