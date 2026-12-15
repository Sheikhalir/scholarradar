# Maintainer handoff
## Architecture
app/page.tsx renders the client directory from data/directory.json. Search, degree/category filters, funding filters and deadline display run in the browser. app/api/saved/route.ts is the only private API. Identity comes from app/chatgpt-auth.ts. The site-specific opaque user ID stays server-side. No email is persisted. Query statements in lib/tracker.mjs are shared with isolation tests.

## Storage and security
The saved table has a composite (owner, record) primary key, stage and note. Every read and delete binds the authenticated owner. Upserts conflict only within the same owner. React escapes rendered text. Writes check Origin and JSON content type, validate allowed catalog ID, stage and note length, and never accept an owner from the body. Private responses use Cache-Control: private, no-store. Restrict database administration access. No analytics, user uploads or credentials belong in the repository. Use synthetic accounts for QA.

## Development and refresh
Use the documented Node version in README. Public record IDs must remain stable across releases. Before editing existing coverage, open both the program or event page and its funding policy. Record date-specific figures with their year. A faculty page without a funded advertisement is an unconfirmed lead. Preserve expired deadlines when historically useful. Stage candidate JSON separately, run node scripts/review.mjs path/to/candidate.json, inspect the diff, then promote the approved rows to data/directory.json. No scheduler or paid API is required.

## Runtime and deployment
DB is a platform binding, not an API key. Sites manages authentication and signs users in via /signin-with-chatgpt. Keep secret values out of .openai/hosting.json. For a new installation register its own site project and assign the DB binding. Run npm run db:generate only for actual schema additions, inspect and commit generated migrations. Apply migrations through the Sites publishing workflow. Run isolation tests, review the dataset and build. Package the clean source and server bundle, save the exact Site version and deploy it. Select the public audience for a public directory. On another host replace the identity adapter and storage binding. Never trust raw visitor headers on an unprotected origin.

## Rollback and checks
Keep the previous known-good Site version. Redeploy that version if necessary. Migrations may have already run; use backward-compatible additive changes and reviewed forward repair migrations. Never roll back by deleting user records. Smoke-test public search, filters, an expired deadline, source links and sign-in. With two separate authorized accounts save the same catalog entry, edit its stage and notes with the first account, and verify the other account’s copy is unchanged after reload and removal. Report any smoke test that could not run. Catalog coverage is selective. Some records are ongoing directories and have no verified application window. No application is submitted by the app.
## Discipline and application-window records
Keep stable IDs, and use one or more approved values from lib/browse.mjs for disciplines. Academic and technical conditions, documents, residual costs and program start are separate fields. Null means unverified. Record opening and closing instants only with a documented UTC offset; retain the human-readable source time zone. closingDate is a date-only sort key. For date-only deadlines without a zone, do not declare closure until the date has passed everywhere. window records the organizer's reviewed application state. A standing program page alone does not establish an open or rolling cycle. Check evidence URLs and re-review expired cycles before adding future dates. The stage-review tool validates these fields. No tracker schema migration accompanies this release.

## In-app user guide

The collapsible How to use ScholarRadar guide above the section tabs covers browsing, funding labels, dates, the private tracker, and where to apply. It is available signed out, with native keyboard-accessible disclosure. Keep its labels in sync with the controls in `app/directory.tsx`.
