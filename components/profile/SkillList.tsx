"use client";

import { useId, useState } from "react";

export const SKILL_LIMIT = 15;

export function SkillList({ skills }: { skills: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const hasMore = skills.length > SKILL_LIMIT;
  const shown = expanded || !hasMore ? skills : skills.slice(0, SKILL_LIMIT);

  return (
    <section aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="text-lg font-semibold text-ink">
        Skills
      </h2>
      <ul id={listId} className="mt-3">
        {shown.map((skill, index) => (
          <li key={index} className="border-b border-line py-2 text-sm text-ink [overflow-wrap:anywhere]">
            {skill}
          </li>
        ))}
      </ul>
      {hasMore ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
          className="mt-3 text-sm font-semibold text-ink underline underline-offset-4"
        >
          {expanded ? "Show fewer" : `Show all ${skills.length} skills`}
        </button>
      ) : null}
    </section>
  );
}
