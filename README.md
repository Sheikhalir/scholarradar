# ScholarRadar
A searchable public directory of graduate funding in the United States, Canada and China, tech events, youth summits and fellowships. Graduate Funding puts master’s and PhD opportunities in a single view with degree and funding filters. Events has separate categories. Each record includes official application guidance, coverage, a deadline or an explicit timing note, and its review date.

## Using the app
Browse anonymously. Choose Sign in to save an opportunity, then open Saved to update its stage, add up to 2,000 characters of notes or remove the entry. Signing out leaves records stored for the account. The directory never publishes these notes. Account identity comes from the Sites authentication gateway. Dates use UTC for day-level comparisons; consult the organizer for the exact cutoff.

## Funding labels
A funded PhD opening is a lab’s advertised funded place; check its actual offer for stipend, fees, health insurance and summer. Competitive TA/RA requires selection and a qualifying appointment. Partial tuition leaves tuition and living costs. Registration scholarships address admission, travel grants reimburse eligible travel, and fully sponsored places depend on sponsor-specific terms. Fellowship terms may differ by nominating country.

## Technology and setup
React, TypeScript and Vinext serve the directory and API on Workers. SQLite-compatible Cloudflare D1 stores personal tracker entries. No paid data API, scraping service or AI key is needed. Use Node 24 and the checked-in lockfile. Install with npm ci using the package registry and locked Vinext source. Run npm run dev for the directory, npm run build for the production bundle, node --test tests/*.test.mjs for the isolation checks, and node scripts/review.mjs for the source review queue. A plain local development server has no authenticated gateway session.

## Data and stewardship
The public source set is data/directory.json. It links to the universities, labs and organizers. Curators should review live first-party terms, update the evidence date, and stage changes in a branch before merging. The review tool takes an optional candidate JSON file, validates required fields, and lists expired deadlines and records older than 90 days. It does not automatically promote or claim fresh opportunities. See HANDOFF.md for releases and operations.

## Privacy and deployment
Production requires the trusted Sites ingress and the DB binding. An independent deployment needs a trusted identity provider and a gateway that strips client-supplied identity headers. Never expose this implementation behind an untrusted header-forwarding reverse proxy. For anonymous self-hosting, disable the tracker API until trusted authentication is configured. See HANDOFF.md. Code is MIT licensed. Linked organizations retain their content rights.
## Browse by discipline
Select one of nine subjects with the keyword box empty. Counts show catalog coverage within the current section, including closed cycles. Degree, funding, status and optional keyword narrow the selection. Expand a record to compare application opening, cutoff and start, academic eligibility, technical requirements, documents and remaining costs. Some categories have no reviewed listings in a section. Earliest-deadline sorting puts undated entries last.

## In-app user guide

The collapsible How to use ScholarRadar guide above the section tabs covers browsing, funding labels, dates, the private tracker, and where to apply. It is available signed out, with native keyboard-accessible disclosure. Keep its labels in sync with the controls in `app/directory.tsx`.

## Funding discovery and source review

Run `node scripts/discover.mjs --out discovery-review.json` to collect leads from the public NSF Awards API, the Canadian government’s EduCanada directory and UCAS financial aid pages. A read-only GitHub workflow runs weekly and offers a downloadable review artifact when enabled. API grants, general directory entries and social announcements are not automatically added as funded positions. Counts in the app describe the reviewed catalog, not total national availability. See HANDOFF for how to review and publish.

## University directory and timelines

The Universities tab groups named programs and lab openings by institution; country and discipline can be selected without a keyword. General scholarship routes remain in Graduate Funding. Mark a record with the canonical university name using the optional `university` field only when a specific degree or lab opening is supported by sources. Discovery also checks four approved university admissions pages in the three countries and records raw date signals and source hashes. Review these for the correct intake and time zone; results never overwrite catalog deadlines automatically.

University program records carry reviewed subject tags and a state/province. Filter by a subject such as Machine Learning without entering a keyword, and combine with country, region, degree, and funding. The optional published-decision filter never infers processing speed from deadlines. Leave decisionTimeline empty unless the institution publishes an applicable timeframe for that program.

## U.S. institution index

The U.S. Index provides a searchable CSV and state filters for operating bachelor’s- and graduate-degree institutions in the exact 50 states. It is based on the U.S. Department of Education College Scorecard institution snapshot dated November 2, 2026. A separate filter shows institutions where at least one specific graduate admission window was verified. A federal directory row does not imply open admissions, a particular program, a matching admission profile, active funding, or accreditation.

International admission windows for Canada, the Netherlands, Australia and New Zealand are maintained in `data/international-admissions.json`. Entries use IDs from the respective institution CSV rather than name matching. Set `opens` and `end` to verified timestamps with offsets; if a source publishes only a day, label the cutoff as date-only and link the official guidance. Open admissions and competitive scholarship rounds are labeled separately. A school with no reviewed record is not presumed closed.

### Profile Match and Faculty Contacts

Open **Profile Match** to rank the reviewed graduate funding catalog. Degree and destination constrain results; field, subject, published funding and timing contribute to the fit score. Known mismatches are flagged and closed or flagged entries are de-prioritized. The score is not an admissions or award prediction; undocumented eligibility requirements are unknown. Profile inputs are never sent to the server. Optional persistence uses this device's local storage and can be cleared from the form.

U.S. Index and China Index rows show Faculty Contacts for connected departments. First sources: University of Florida CISE and Tsinghua Advanced Computing. The click-to-refresh API accepts a mapped department ID only, with fixed HTTPS university URLs, no redirects and bounded fetching. Official institution-domain email, clearly work-labelled numbers, names and research appear where the source provides them. Links are restricted to official domains. The original directory remains accessible if parsing fails. Faculty listing is not evidence of a current opening. To expand, add confirmed institution IDs, official department sources, parser adapters and tests; never accept arbitrary fetch URLs from visitors.
