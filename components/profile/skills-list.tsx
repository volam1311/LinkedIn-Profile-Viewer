const VISIBLE = 6;

function SkillItems({ skills }: { skills: string[] }) {
  return (
    <ul>
      {skills.map((skill) => (
        <li key={skill} className="border-b border-line py-2 text-sm break-words text-ink">
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function SkillsList({ skills }: { skills: string[] }) {
  const rest = skills.slice(VISIBLE);
  return (
    <section aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="mb-3 text-lg font-semibold text-ink">
        Skills
      </h2>
      <SkillItems skills={skills.slice(0, VISIBLE)} />
      {rest.length > 0 ? (
        <details className="group">
          <summary className="mt-3 cursor-pointer list-none rounded-sm text-sm font-medium text-ink underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show all {skills.length} skills</span>
            <span className="hidden group-open:inline">Show fewer skills</span>
          </summary>
          <SkillItems skills={rest} />
        </details>
      ) : null}
    </section>
  );
}
