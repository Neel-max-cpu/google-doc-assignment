# Architecture note

## Product slice

Folio prioritizes a complete create → edit → save → reopen loop, plus a small but demonstrable sharing and import workflow. The app uses Next.js App Router server-rendered pages and Server Actions, with Tiptap providing the browser editor and PostgreSQL persisting documents and access data.

## Data and access

- `users`: text ID, display name, and optional profile description.
- `documents`: UUID, owner ID, title, Tiptap JSON content, and update timestamp.
- `document_shares`: document/user pairs with a composite primary key.

Document content is stored as JSONB so rich-text marks and structure survive reopening. `lib/docs.ts` centralizes document access checks. Server actions derive the active profile from a signed, HTTP-only cookie and check ownership or sharing before mutations. The account picker is deliberately a demo identity mechanism, not secure authentication.

## UX and reliability choices

- The editor debounces saves to reduce write traffic. Conflict resolution is last-write-wins instead of real-time merging.
- Imports are converted to editor JSON in the browser and create a new document. Supported types are `.txt`, `.md`, and `.docx`, limited to 2 MB.
- Sharing is owner-managed: the searchable multi-select adds multiple collaborators, while the separate access list makes existing access visible and individually revocable.
- Zod validates profile and sharing inputs; document reads and writes also enforce access checks.

## Prioritized and deferred

Depth in the core document and sharing flows was prioritized over production authentication, collaborative cursors/CRDTs, roles, version history, and document deletion. With another 2–4 hours, I would first add browser-level tests for import/share/revoke, then improve authentication and concurrent-edit handling.

## Deployment

The deployment uses Vercel plus PostgreSQL (for example, Neon). The reviewer-facing URL is listed in the README. Configure `DATABASE_URL` and `SESSION_SECRET` in the deployment environment and apply the Drizzle schema to the production database.
