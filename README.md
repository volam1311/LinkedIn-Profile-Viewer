# LinkedIn Profile Viewer

[![CI](https://github.com/volam1311/LinkedIn-Profile-Viewer/actions/workflows/ci.yml/badge.svg)](https://github.com/volam1311/LinkedIn-Profile-Viewer/actions/workflows/ci.yml)
![framework](https://img.shields.io/badge/framework-Next.js%2016-0b6bcb?labelColor=555)
![ui](https://img.shields.io/badge/ui-React%2019%20%7C%20Tailwind%204-0b6bcb?labelColor=555)
![language](https://img.shields.io/badge/language-TypeScript%20strict-0b6bcb?labelColor=555)
![node](https://img.shields.io/badge/node-22-0b6bcb?labelColor=555)
![deploy](https://img.shields.io/badge/deploy-Vercel-555?labelColor=555)

Paste a LinkedIn profile URL and see that person's profile as a clean, readable page: header, about, career timeline, education and skills. Light and dark themes included.

| Light | Dark |
| --- | --- |
| ![Home, light mode](docs/ui/Lightmode.png) | ![Home, dark mode](docs/ui/Darkmode.png) |
| ![Profile, light mode](docs/ui/Lightprofileview.png) | ![Profile, dark mode](docs/ui/Darkprofileview.png) |

## Tech stack

- [Next.js 16](https://nextjs.org) App Router with React 19
- TypeScript in strict mode
- Tailwind CSS 4
- [Zod](https://zod.dev) to validate scraper responses
- [Vitest](https://vitest.dev) for unit and integration tests
- Profile data from the [Apify](https://apify.com) `harvestapi/linkedin-profile-scraper` actor
- Hosted on Vercel

## Getting started

You need Node.js 22, the version CI uses.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and paste a profile URL such as `linkedin.com/in/some-name`.

To work without an Apify token or any cost, set `PROFILE_PROVIDER=fixture` in `.env.local`. Every profile then loads from the local test fixture.

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `APIFY_API` | When `PROFILE_PROVIDER=apify` | Your Apify API token |
| `PROFILE_PROVIDER` | No | `apify` (default) or `fixture` |

With the `fixture` provider, these slugs trigger each error state so you can check the UI:

| Slug | Error |
| --- | --- |
| `test-not-found` | `not_found` |
| `test-timeout` | `timeout` |
| `test-quota` | `quota_exceeded` |
| `test-error` | `source_error` |

## How it works

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page with the URL search form |
| `/profile/[slug]` | Server-rendered profile page, with a loading skeleton and error states |
| `GET /api/profile?url=…` | JSON API that returns `{ profile }` or `{ error: { code, message } }` |

### Data flow

```
LinkedIn URL
  → parseLinkedInUrl        lib/linkedin-url.ts
  → getProvider()           lib/providers/index.ts
  → ProfileProvider         apify.ts or fixture.ts
  → Zod schema + mapper     apify-schema.ts, apify-mapper.ts
  → Profile                 lib/profile/types.ts
  → UI                      components/profile/
```

- **URL parsing** accepts URLs with or without `https://` and any `*.linkedin.com` host. It lowercases the slug and rebuilds a canonical `https://www.linkedin.com/in/<slug>` URL.
- **Providers** implement one interface, `ProfileProvider.getProfile({ slug, url })`. The UI only ever sees our own `Profile` type, never raw Apify JSON.
- **The Apify provider** is server-only (`import "server-only"`). Each run has a 60-second actor timeout and a $0.02 charge cap. Responses are checked against a Zod schema before mapping.

### Errors

Provider failures are thrown as a `ProviderError` with one of these codes. Each code maps to an HTTP status and a user-facing message in `lib/profile-error-messages.ts`.

| Code | HTTP | Meaning |
| --- | --- | --- |
| `invalid_url` | 400 | Input is not a LinkedIn profile URL |
| `not_found` | 404 | Profile doesn't exist or is private |
| `source_error` | 502 | Apify failed or returned an error |
| `invalid_response` | 502 | Apify's reply didn't match the schema |
| `quota_exceeded` | 503 | Apify quota or rate limit hit |
| `timeout` | 504 | The actor run took too long |

## Project structure

```
app/
  api/profile/route.ts     JSON API
  profile/[slug]/          Profile page, error and not-found states
  page.tsx                 Home page
components/
  profile/                 Profile sections: hero, timeline, education, skills
lib/
  linkedin-url.ts          URL parsing and normalisation
  profile/                 Profile type and formatting helpers
  providers/               ProfileProvider interface, Apify and fixture providers
tests/
  fixtures/                Sample Apify responses
  unit/                    Pure logic tests
  integration/             API route tests
docs/ui/                   UI designs
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc --noEmit` |
| `npm run test:unit` | Unit tests |
| `npm run test:integration` | Integration tests |

Tests never call external services: they use the JSON fixtures in `tests/fixtures/` and stub `fetch`. GitHub Actions runs lint, typecheck, unit and integration tests on every push and pull request.
