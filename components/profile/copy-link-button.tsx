"use client";

import { useState } from "react";

export function CopyLinkButton() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="h-10 rounded-md border-2 border-field-border/60 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-band"
      >
        {status === "copied" ? "Copied" : "Copy link"}
      </button>
      <span role="status" className="sr-only">
        {status === "copied" ? "Link copied" : status === "failed" ? "Couldn't copy the link" : ""}
      </span>
    </>
  );
}
