"use client";

import { useState } from "react";

type Status = "idle" | "copied" | "failed";

export function CopyLinkButton() {
  const [status, setStatus] = useState<Status>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="rounded border border-field-line px-3 py-2 text-sm font-semibold text-ink"
      >
        Copy link
      </button>
      <span aria-live="polite" className="text-sm text-muted">
        {status === "copied" ? "Copied" : status === "failed" ? "Couldn't copy" : ""}
      </span>
    </span>
  );
}
