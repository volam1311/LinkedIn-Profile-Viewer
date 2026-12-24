import type { Timeline, TimelineBar } from "../../lib/profile/timeline";

function barClass(bar: TimelineBar): string {
  if (bar.current) return "bg-accent text-accent-ink";
  if (bar.kind === "job") return "bg-bar text-bar-ink";
  return "border-2 border-field-border bg-surface text-ink";
}

export function CareerTimeline({ timeline, summary }: { timeline: Timeline; summary: string | null }) {
  return (
    <section aria-labelledby="career-heading" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="career-heading" className="text-xl font-semibold text-ink">
          {summary ?? "Career"}
        </h2>
        <p className="text-sm text-muted">Select a bar to read about it</p>
      </div>
      <div
        role="region"
        aria-label="Career timeline"
        tabIndex={0}
        className="mt-4 overflow-x-auto rounded-sm pb-2"
      >
        <div className="min-w-[40rem]">
          <ul className="space-y-2">
            {timeline.lanes.map((lane, laneIndex) => (
              <li key={laneIndex} className="relative h-12">
                <ul>
                  {lane.map((bar) => (
                    <li key={bar.anchorId}>
                      <a
                        href={`#${bar.anchorId}`}
                        title={[bar.label, bar.sub, bar.range].filter(Boolean).join(", ")}
                        style={{ left: `${bar.startPct}%`, width: `${bar.widthPct}%` }}
                        className={`absolute inset-y-0 flex flex-col justify-center overflow-hidden rounded-md px-2 text-xs transition-opacity hover:opacity-85 ${barClass(bar)}`}
                      >
                        <span className="truncate font-semibold">{bar.label}</span>
                        {bar.sub ? <span className="truncate">{bar.sub}</span> : null}
                        <span className="sr-only">, {bar.range}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="relative mt-3 h-6 border-t-2 border-field-border/50">
            {timeline.ticks.map((tick) => (
              <span
                key={tick.year}
                className="absolute top-1 text-xs text-muted"
                style={{ left: `${tick.pct}%` }}
              >
                {tick.year}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
