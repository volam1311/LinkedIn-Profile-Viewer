"use client";

import Image from "next/image";
import { useState } from "react";

type Props = { photoUrl: string | null; name: string; fallback: string };

export function ProfileAvatar({ photoUrl, name, fallback }: Props) {
  const [failed, setFailed] = useState(false);

  if (photoUrl && !failed) {
    return (
      <Image
        src={photoUrl}
        alt={name}
        width={112}
        height={112}
        unoptimized
        onError={() => setFailed(true)}
        className="size-24 shrink-0 rounded-full bg-chip object-cover sm:size-28"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex size-24 shrink-0 items-center justify-center rounded-full bg-chip text-3xl font-bold text-bar-ink sm:size-28 sm:text-4xl"
    >
      {fallback}
    </div>
  );
}
