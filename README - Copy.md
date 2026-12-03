# PathPilot

A student career-companion MVP built with React, TypeScript, Tailwind, Express, tRPC, and a managed MySQL database. Open Preview to explore the clearly labeled sample dashboard, personalize a guest journey, or use real account authentication.

## What works

The twelve connected workspaces cover career discovery, six-step onboarding, education-aware roadmaps, self-reported milestone and daily-task progress, learning sources, project recommendations with GitHub portfolio links, opportunity discovery directories, resume editing and PDF export, interview practice, and a real server-side AI mentor. Light/dark mode and responsive navigation are included. Account records are owner-scoped; guest state is stored in the current browser and is not a simulated login. Resume drafts must be explicitly saved.

The AI uses the live-catalog `gpt-6-luna` model through project service credentials, exclusively on the server. It provides career guidance, onboarding roadmap generation, resume assistance and interview feedback. It has input limits, a per-process session/IP rate limit, timeouts, validated structured roadmap output, and visible errors. It does not claim current external opportunities or salary figures. AI calls use the project's AI allowance.

## Backend choice

The product brief requests **Supabase**. No Supabase project or credentials were supplied, and the user has a pending choice between connecting their Supabase project and using the provisioned managed backend. This checkpoint implements the real provisioned Manus OAuth + managed database path and labels it in the login experience. It must not be described as a connected Supabase deployment. Connecting Supabase requires the user's project URL, publishable key and schema/RLS setup, then replacing the provider-specific adapter. The app has not been published by this task.

## Persistence

`student_workspaces` stores a versioned per-user aggregate of profile, assessment, roadmap, resource saves, portfolio submissions, resume and progress. Its primary key is the authenticated user ID. Client calls cannot choose another user's ID. `career_resources` is an extensible reviewed catalog schema; the initial curated resource collection is versioned in application source. No fictitious open jobs, internships, hackathons or application links are seeded. See `SOURCES.md` for provenance.

Development and production share the same managed database. Migrations are additive and checked into `drizzle/`. Do not use arbitrary live writes to test the database.

## Commands and structure

Use `pnpm check` for types, `pnpm test` for deterministic mocked tests, `pnpm build` for the production build, and `pnpm dev` as the platform-declared development command on the configured `PORT`. Apply checked-in migrations deliberately with `pnpm db:migrate`. Do not perform live AI benchmarks without approval.

The responsive shell is `client/src/pages/Home.tsx`. Feature components are separated under `client/src/components/career/`; core state and starter plans are in `client/src/lib/career.ts`. Server APIs are in `server/career.ts`; authentication remains in the scaffold's validated `server/_core` implementation. Route discovery is declared in `client/public/manus-routes.json`.

## Boundaries

Course and roadmap completion is student-reported, not externally certified. Opportunity views link to real source directories, not an automatically refreshed job/event feed. Estimated study durations are suggestions. Career guidance is educational and exploratory, not a guarantee of admissions, salary, or employment. Rate limits use process memory and should be upgraded to shared durable limits for a multi-instance public launch. Current models support an MVP, not a production applicant tracking system.
