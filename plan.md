# PathPilot implementation plan

## Product and scope
Build a functional React/TypeScript/Tailwind career companion, not a landing page. The entry experience is an interactive, explicitly labeled example dashboard for exploration, with a clear action to personalize it. New users who choose personalization follow a six-step assessment before entering their own dashboard. The dashboard connects discovery, education-specific roadmap, tasks, learning resources, projects, opportunities, resume building, interview practice, mentor, and profile.

Authentication and persistence must be real rather than simulated. Supabase is requested; the user is choosing between connecting an existing Supabase project and using the already-provisioned managed auth/database. Provider-independent UI development can proceed while this choice is pending. Guest example progress can persist in localStorage and must never be represented as an authenticated account. Private server data requires a validated user and owner-scoped queries. AI mentor uses the real server-side model API, selected from the live catalog (gpt-6-luna, low-cost with adequate instruction following and writing). AI availability and errors are visible; no canned response is presented as a live completion.

Learning sources use actual official links. Opportunity pages distinguish source directories from open, individually verified listings; do not invent companies hiring, deadlines, prizes, salaries, or application links. Course completion, projects, saved resources, roadmap and assessment data have interactive persistence. PDF resume download can use a generated downloadable PDF or a print-friendly export.

## Design
The user requests a premium modern SaaS dashboard with soft gradients, rounded cards, minimal typography, clear progress, welcoming illustrations, responsive layout, light and dark modes. Apply this direction directly.

- **Design movement:** Contemporary editorial productivity software with warm minimalism.
- **Core principles:** One clear next step; generous whitespace; useful information density; accessible green-first progress hierarchy.
- **Color philosophy:** Warm ivory workspace, white cards, deep forest text, a signature emerald (#14856d), muted sage, small apricot and violet supporting accents.
- **Layout paradigm:** Persistent narrow left navigation, airy main work area, an asymmetric primary/secondary dashboard column. The hero combines personal guidance on the left with an original compact growth illustration on the right.
- **Signature elements:** Angular path/arrow brand mark; mint-tinted career trajectory cards; segmented roadmap milestones and compact progress rings.
- **Interaction:** Direct verbs, visible button states, inline saving feedback, discoverable details. Secondary views retain the familiar shell.
- **Animation:** 180ms hover and page transitions, gentle card elevation; respect reduced-motion. No blocking entrance animation.
- **Typography:** Manrope for headings and brand, DM Sans for body and controls; large 30–34px greeting, 20px section headings, 14px body and 11px uppercase overlines.
- **Brand essence:** Your next chapter, made clear. A practical career companion for students. Supportive, focused, optimistic.
- **Brand voice:** Encouraging without hype: “Small steps. A future that's yours.” and “Pick up where you left off.”
- **Wordmark:** A rounded emerald tile carrying a white branching path arrow, followed by a bold close-tracked PathPilot wordmark.
- **Signature brand color:** Emerald #14856d.

## Architecture and serving
Use the scaffold's Vite React client and Express/tRPC server, served together on the configured port 3000. Keep secrets server-side. The backend provider decision changes the persistence adapter, not the visual modules. Backend context and mutation schemas validate ownership and inputs. Use reusable components and route-aware navigation rather than disconnected static views.

## Project structure
- `client/src/pages/Home.tsx`: main route dispatch and responsive dashboard shell.
- `client/src/components/career/`: dashboard sections, onboarding, resource views, resume/interview/mentor workspaces.
- `client/src/lib/career.ts`: typed profile, career catalog, starter roadmaps and local guest-state helpers.
- `client/src/index.css`: design tokens, dark mode, responsive component styles.
- `server/routers.ts` and `server/career.ts`: authenticated persistence and AI procedures, with provider-specific adapters if needed.
- `drizzle/schema.ts` and `drizzle/`: managed persistence schema if selected; `supabase/` SQL if Supabase is selected.
- `client/public/`: favicon, app assets, route manifest.

## Dependencies and constraints
No Supabase credentials have been supplied. A request is pending for the user's backend choice; do not claim the Supabase integration is connected without them. The provisioned managed database cannot be disabled, but it need not be used if Supabase is selected. Do not publish without user authorization. Save the delivered project as a checkpoint, then direct the user to Preview.
