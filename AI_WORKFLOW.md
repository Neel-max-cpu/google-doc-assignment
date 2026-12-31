# AI workflow note

## Tool used

GitHub Copilot via Copilot SDK in VS Code was used for implementation. Snitch.ai was used to explore page-design mockups.

## Where it helped

Copilot helped trace the Next.js flows and accelerate focused changes across profile creation, document sharing, import UI, editor formatting, and the shadcn combobox integration. It also helped draft the setup and architecture documentation. Snitch.ai sped up visual exploration; its mockups were used as references rather than copied as implementation.

## Output reviewed or changed

- The initial share-target validation treated every user ID as a UUID. The seeded profiles use text IDs, so validation was changed to accept the actual schema and verify selected users against the database.
- The initial dark outer page frame was removed after reviewing the supplied UI reference and the resulting screenshot.
- The initial single-user share control was replaced with a searchable multi-select and a separate list for existing access, including per-person revocation.
- AI-generated code was kept only after checking it against the current project APIs, schema, and type checker.

## Verification

`npm test` and `npm run build` passed after the latest application changes. The test suite covers access rules and input validation. UX changes were iterated against the screenshots supplied with the task; there is no automated browser visual-regression or end-to-end suite in this project. The live URL is documented, but its availability could not be verified from this environment because the host lookup failed.
