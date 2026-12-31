# AI workflow note

## Tool used

GitHub Copilot via Copilot SDK in VS Code was used during this implementation session.

## Where it helped

Copilot helped trace the existing Next.js, Tiptap, and Drizzle flows and accelerate focused changes across profile creation, document sharing, import UI, editor formatting, and the shadcn combobox integration. It also helped draft the setup and architecture documentation.

## Output reviewed or changed

- The initial share-target validation treated every user ID as a UUID. The seeded profiles use text IDs, so validation was changed to accept the actual schema and verify selected users against the database.
- The initial dark outer page frame was removed after reviewing the supplied UI reference and the resulting screenshot.
- The initial single-user share control was replaced with a searchable multi-select and a separate list for existing access, including per-person revocation.
- AI-generated code was kept only after checking it against the current project APIs, schema, and type checker.

## Verification

`npm test` and `npm run build` passed after the latest application changes. The test suite covers access rules and input validation. UX changes were iterated against the screenshots supplied with the task; there is no automated browser visual-regression or end-to-end suite in this project. A final smoke test against the deployed URL remains pending deployment.
