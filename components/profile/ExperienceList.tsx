import { formatDuration, formatRange } from "../../lib/profile/format";
import type { Experience } from "../../lib/profile/types";

export function ExperienceList({ items }: { items: Experience[] }) {
  return (
    <section aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="text-2xl font-semibold text-ink">
        Experience
      </h2>
      <ol className="mt-6 flex flex-col gap-8">
        {items.map((item, index) => {
          const range = formatRange(item.startDate, item.endDate, item.isCurrent);
          const duration = formatDuration(item.startDate, item.endDate, item.isCurrent);
          const heading = item.title ?? item.company;
          const subline = [item.title ? item.company : null, item.location].filter(Boolean).join(", ");
          return (
            <li key={index} className="grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
              <p className="text-sm text-muted [overflow-wrap:anywhere]">
                {range ? <span className="block">{range}</span> : null}
                {duration ? <span className="block">{duration}</span> : null}
              </p>
              <div className="min-w-0 sm:col-start-2">
                {heading ? (
                  <h3 className="font-semibold text-ink [overflow-wrap:anywhere]">{heading}</h3>
                ) : null}
                {subline ? <p className="text-sm text-muted [overflow-wrap:anywhere]">{subline}</p> : null}
                {item.description ? (
                  <p className="mt-3 whitespace-pre-line text-sm text-ink [overflow-wrap:anywhere]">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
