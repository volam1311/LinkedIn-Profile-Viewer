import { formatRange } from "../../lib/profile/dates";
import type { Education } from "../../lib/profile/types";
import { Section } from "./section";

export function EducationList({ items }: { items: Education[] }) {
  return (
    <Section id="education-heading" title="Education">
      <ol className="space-y-6">
        {items.map((study, index) => {
          const title = [study.degree, study.field].filter(Boolean).join(", ") || study.school || "Study";
          return (
            <li
              key={index}
              id={`edu-${index}`}
              className="grid scroll-mt-4 gap-1 rounded-md sm:grid-cols-[9rem_1fr] sm:gap-6 target:bg-band target:outline-8 target:outline-band"
            >
              <p className="text-sm text-muted">{formatRange(study.startDate, study.endDate, false)}</p>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold break-words text-ink">{title}</h3>
                {study.school && title !== study.school ? (
                  <p className="text-sm text-muted">{study.school}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
