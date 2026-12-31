import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "../../../lib/db";
import { users } from "../../../lib/schema";
import { getDoc } from "../../../lib/docs";
import { requireUser } from "../../../lib/session";
import { shareDoc } from "../../actions";
import Editor from "./editor";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const doc = await getDoc(id, user);
  if (!doc) notFound();
  const [profileResult, profiles] = await Promise.all([
    db.select().from(users).where(eq(users.id, user)),
    db.select().from(users).orderBy(asc(users.name)),
  ]);
  const profile = profileResult[0];
  const names = new Map(profiles.map((person) => [person.id, person.name]));
  return (
    <div className="min-h-[calc(100vh-3rem)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee2dc] px-5 py-4 sm:px-8">
        <div className="flex items-center gap-4">
          <Link href="/docs" className="brand-mark">
            <span className="brand-icon">F</span> folio
          </Link>
          <span className="hidden h-6 w-px bg-[#eadbd2] sm:block" />
          <Link
            href="/docs"
            className="text-sm font-medium text-[#806f65] hover:text-[#99420d]"
          >
            ← All documents
          </Link>
        </div>
        <span className="text-sm text-[#806f65]">{profile?.name ?? user}</span>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ecdfd7] bg-white px-4 py-3">
          {doc.ownerId === user ? (
            <form
              action={shareDoc.bind(null, id)}
              className="flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-[#92796d]">
                Share with
              </span>
              <select
                name="user"
                aria-label="Choose a collaborator"
                required
                className="text-field !mt-0 !w-auto !py-2 text-sm"
              >
                {profiles
                  .filter((person) => person.id !== user)
                  .map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name}
                    </option>
                  ))}
              </select>
              <button
                disabled={profiles.length < 2}
                className="button-primary !py-2"
              >
                Share
              </button>
            </form>
          ) : (
            <p className="text-sm text-[#806f65]">
              Shared with you by{" "}
              <span className="font-semibold text-[#382820]">
                {names.get(doc.ownerId) ?? "a collaborator"}
              </span>
            </p>
          )}
          {doc.ownerId === user && (
            <p className="text-xs text-[#806f65]">
              Shared with{" "}
              {doc.sharedWith.length
                ? doc.sharedWith
                    .map((id) => names.get(id) ?? "a collaborator")
                    .join(", ")
                : "no one yet"}
            </p>
          )}
        </div>
        <Editor id={id} title={doc.title} content={doc.content as object} />
      </div>
    </div>
  );
}
