# Folio - collaborative documents

Folio is a lightweight document workspace for creating, editing, importing, and sharing team documents. This is a focused product slice, not production identity or real-time collaboration software.

## What works

- Create, rename, and edit documents in the browser with bold, italic, underline, headings, lists, and selectable text sizes.
- Autosave document content as Tiptap JSON in PostgreSQL and reopen it later.
- Import `.txt`, `.md`, and `.docx` files up to 2 MB. Each import creates a new editable document.
- Create workspace profiles in the UI. A profile has a display name, generated ID, and optional description.
- Owners can search for and share with multiple profiles, and revoke access for an individual collaborator.
- Shared collaborators can edit and rename a document.

## Local setup

### Requirements

- Node.js 20.9 or newer
- npm
- A PostgreSQL database. A free Neon Postgres project works with the included serverless driver.

### Configure and run

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and set:

   ```env
   DATABASE_URL=postgresql://...
   SESSION_SECRET=replace-with-a-long-random-secret
   ```

   Use a private database URL and a unique session secret. Keep `.env` out of source control.

   Generate a session secret with:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Apply the schema and add the optional demo profiles:

   ```sh
   npm run db:push
   npm run db:seed
   ```

   Seeding is optional; the first user can instead create a profile from the login screen.

4. Start the development server:

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

The seeded demo profiles are Asha, Ben, and Chen. Login is profile selection without a password, so this demo authentication is **not suitable for production**.

## Validation

```sh
npm test
npm run build
```

The Vitest suite checks document access rules and profile/share-target validation. Server actions also validate input and check document ownership/access before saving, sharing, or revoking access. File imports enforce the supported extensions and 2 MB limit and report unreadable files in the UI.

## Deployment

The app is designed for Vercel with a PostgreSQL database such as Neon:

1. Import the source repository into Vercel.
2. Add `DATABASE_URL` and a private `SESSION_SECRET` in the deployment environment.
3. Apply the Drizzle schema to the production database with `npm run db:push`.
4. Deploy and verify profile creation, document editing, and sharing on the deployed URL.

**Live product URL:** [Folio](https://doc-folio-rho.vercel.app/)

**Git Hub URL:** [GitHub](https://github.com/Neel-max-cpu/google-doc-assignment.git)

**Submission folder:** [Google Drive](https://drive.google.com/drive/folders/1Y6gXa7QN8JyDXEw7pgtcedw2uFi5GfO6?usp=sharing)

**Walkthrough video:** [Watch the project walkthrough](https://youtu.be/zbvmKbP8EGM)

## Engineering notes

- [Architecture note](./ARCHITECTURE.md)
- [AI workflow note](./AI_WORKFLOW.md)
- [Submission inventory](./SUBMISSION.md)
- [Walkthrough video URL file](./WALKTHROUGH_URL.txt)

## Intentional scope cuts

There is no password-based authentication, role-based sharing, delete flow, or real-time co-editing. Autosave is debounced; simultaneous edits are last-write-wins. See the architecture note for the tradeoffs and the next improvements.
