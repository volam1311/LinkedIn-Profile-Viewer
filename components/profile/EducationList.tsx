import { formatRange } from "../../lib/profile/format";
import type { Education } from "../../lib/profile/types";

export function EducationList({ items }: { items: Education[] }) {
  return (
    <section aria-labelledby="education-heading">
      <h2 id="education-heading" className="text-2xl font-semibold text-ink">
        Education
      </h2>
      <ol className="mt-6 flex flex-col gap-6">
        {items.map((item, index) => {
          const range = formatRange(item.startDate, item.endDate);
          const qualification = [item.degree, item.field].filter(Boolean).join(", ");
          const heading = qualification || item.school;
          return (
            <li key={index} className="grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
              <p className="text-sm text-muted [overflow-wrap:anywhere]">{range}</p>
              <div className="min-w-0 sm:col-start-2">
                {heading ? (
                  <h3 className="font-semibold text-ink [overflow-wrap:anywhere]">{heading}</h3>
                ) : null}
                {qualification && item.school ? (
                  <p className="text-sm text-muted [overflow-wrap:anywhere]">{item.school}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
