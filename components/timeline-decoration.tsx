const TOP = [
  { left: 22, width: 10.5, accent: false },
  { left: 33, width: 20, accent: false },
  { left: 53.5, width: 19.5, accent: false },
  { left: 73.5, width: 26.5, accent: true },
];

const BOTTOM = [
  { left: 0, width: 21.5 },
  { left: 36, width: 14.5 },
];

export function TimelineDecoration() {
  return (
    <div aria-hidden="true" className="relative hidden h-36 sm:block">
      {TOP.map((box) => (
        <span
          key={box.left}
          className={`absolute top-0 h-16 rounded-md border-2 border-dashed ${box.accent ? "border-accent" : "border-field-border/70"}`}
          style={{ left: `${box.left}%`, width: `${box.width}%` }}
        />
      ))}
      {BOTTOM.map((box) => (
        <span
          key={box.left}
          className="absolute top-20 h-11 rounded-md border-2 border-dashed border-field-border/70"
          style={{ left: `${box.left}%`, width: `${box.width}%` }}
        />
      ))}
    </div>
  );
}
