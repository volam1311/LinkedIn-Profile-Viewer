import { formatDuration, formatRange, spanMonths } from "../../lib/profile/dates";
import type { Experience } from "../../lib/profile/types";
import { Section } from "./section";

export function ExperienceList({ items, nowIndex }: { items: Experience[]; nowIndex: number }) {
  return (
    <Section id="experience-heading" title="Experience">
      <ol className="space-y-8">
        {items.map((job, index) => {
          const months = spanMonths(job.startDate, job.endDate, job.isCurrent, nowIndex);
          const where = [job.company, job.location].filter(Boolean).join(", ");
          return (
            <li
              key={index}
              id={`exp-${index}`}
              className="grid scroll-mt-4 gap-1 rounded-md sm:grid-cols-[9rem_1fr] sm:gap-6 target:bg-band target:outline-8 target:outline-band"
            >
              <div className="text-sm text-muted">
                <p>{formatRange(job.startDate, job.endDate, job.isCurrent)}</p>
                {months ? <p>{formatDuration(months)}</p> : null}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-ink">{job.title ?? job.company ?? "Role"}</h3>
                {where ? <p className="text-sm text-muted">{where}</p> : null}
                {job.description ? (
                  <p className="mt-3 max-w-prose whitespace-pre-line break-words text-ink">{job.description}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
