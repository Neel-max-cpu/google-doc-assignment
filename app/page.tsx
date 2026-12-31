import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "../lib/db";
import { documents, shares, users } from "../lib/schema";
import { login } from "./actions";

export default async function Home() {
  await connection();
  const profiles = await db.select().from(users).orderBy(asc(users.name));
  const counts = await Promise.all(
    profiles.map(async (profile) => {
      const owned = await db
        .select({ id: documents.id })
        .from(documents)
        .where(eq(documents.ownerId, profile.id));
      const shared = await db
        .select({ id: shares.documentId })
        .from(shares)
        .where(eq(shares.userId, profile.id));
      return [profile.id, owned.length + shared.length] as const;
    }),
  );
  const documentCounts = new Map(counts);

  return (
    <div className="min-h-[calc(100vh-3rem)]">
      <header className="flex items-center justify-between border-b border-[#eee2dc] px-6 py-5 sm:px-10">
        <Link href="/" className="brand-mark">
          <span className="brand-icon">F</span> folio
        </Link>
        <span className="hidden text-xs font-medium tracking-[0.18em] text-[#92796d] sm:block">
          COLLABORATIVE DOCS
        </span>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-5xl items-center gap-12 px-6 py-12 md:grid-cols-[1fr_390px] md:px-12">
        <section className="max-w-xl">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> A quieter place to do your best
            work
          </div>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.045em] text-[#2b211c] sm:text-5xl">
            Good ideas deserve{" "}
            <span className="text-[#99420d]">room to grow.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#806f65]">
            Write, organize, and share the work your team is building together.
          </p>
          <div className="mt-9 hidden items-center gap-3 text-sm text-[#76645a] md:flex">
            <div className="avatar-stack">
              <span>A</span>
              <span>M</span>
              <span>J</span>
            </div>
            <span>Thoughtful work, made together.</span>
          </div>
        </section>

        <section className="rounded-2xl border border-[#eadbd2] bg-white/90 p-6 shadow-[0_20px_65px_-35px_rgba(87,48,25,0.28)] sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#a4562d]">
              Welcome to Folio
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#2b211c]">
              Choose a profile
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#88766c]">
              Sign in to pick up where you left off, or create a new workspace
              profile.
            </p>
          </div>

          <form action={login} className="space-y-2.5">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                name="user"
                value={profile.id}
                className="profile-choice group"
              >
                <span className="profile-avatar">
                  {profile.name.trim().charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold text-[#382820]">
                    {profile.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-[#8b786d]">
                    {profile.description ||
                      `${documentCounts.get(profile.id) ?? 0} documents`}
                  </span>
                </span>
                <span
                  className="text-[#a4562d] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </button>
            ))}
            {profiles.length === 0 && (
              <p className="rounded-lg bg-[#fbf6f2] p-4 text-sm text-[#806f65]">
                No profiles yet. Create the first one to get started.
              </p>
            )}
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#f0e7e1] pt-5">
            <span className="text-xs text-[#88766c]">New around here?</span>
            <Link href="/register" className="button-primary">
              Create a profile <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </div>
      <footer className="flex items-center justify-between px-6 pb-5 text-[11px] font-medium tracking-wide text-[#9b887d] sm:px-10">
        <span>FOLIO WORKSPACE</span>
        <span>TEST ENVIRONMENT</span>
      </footer>
    </div>
  );
}
