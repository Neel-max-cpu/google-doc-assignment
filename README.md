# Doc editor

## Run
1. Create a free Postgres database on Neon.
2. `cp .env.example .env` and fill in both values.
3. `npm install && npm run db:push && npm run db:seed && npm run dev`
4. `npm test` runs the access test.

The seeded profiles are Asha, Ben, and Chen. You can also create a profile directly from the login screen. This demo uses profile selection rather than passwords, so it is for evaluation only and is not production authentication.

New profiles have a generated ID, a required display name, and an optional 160-character description. Owners can share documents with any profile in the workspace; shared users can edit the document.

## Scope
- Import: .txt, .md, .docx, up to 2 MB.
- Owner can share; shared users can edit and rename.
- Autosave; simultaneous edits are last-write-wins.
- Not built: real-time collaboration, unshare, delete, roles.
