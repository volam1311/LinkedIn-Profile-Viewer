@AGENTS.md

# LinkedIn profile viewer

Paste a LinkedIn profile URL, see that person's profile page.
Next.js App Router, strict TypeScript, Tailwind, deployed on Vercel.
Data comes from an Apify actor. UI designs are in docs/ui/.

## Rules

- UI uses our own Profile type, never raw Apify JSON
- Apify is only called from server code, behind a ProfileProvider interface
- Tests never call external services
- Never commit secrets or real personal data
- No inline comments
- Work on one small task at a time and show a plan first
- Ask before adding a dependency
- Do not upgrade Next.js or other dependencies unless I ask
- Explain new code after writing it