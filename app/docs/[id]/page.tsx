import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "../../../lib/db";
import { users } from "../../../lib/schema";
import { getDoc } from "../../../lib/docs";
import { requireUser } from "../../../lib/session";
import { unshareDoc } from "../../actions";
import Editor from "./editor";
import ShareForm from "./share-form";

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
  const sharedProfiles = profiles.filter((person) =>
    doc.sharedWith.includes(person.id),
  );
  const availableProfiles = profiles.filter(
    (person) => person.id !== user && !doc.sharedWith.includes(person.id),
  );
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
        {doc.ownerId === user ? (
          <div className="mb-5 grid gap-5 rounded-xl border border-[#ecdfd7] bg-white p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.9fr)]">
            <section>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#92796d]">
                Invite collaborators
              </p>
              <p className="mb-3 mt-1 text-xs leading-5 text-[#806f65]">
                Search by name and select one or more people to give them edit access.
              </p>
              <ShareForm documentId={id} profiles={availableProfiles} />
            </section>

            <section className="border-t border-[#eee2dc] pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#49362b]">People with access</h2>
                <span className="text-xs text-[#9a877d]">{sharedProfiles.length + 1}</span>
              </div>
              <div className="max-h-48 divide-y divide-[#f1e7e1] overflow-y-auto">
                <div className="flex items-center gap-2.5 py-2">
                  <span className="profile-avatar !size-8 !text-xs">
                    {profile?.name.charAt(0).toUpperCase() ?? "?"}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#49362b]">
                    {profile?.name ?? "You"}
                  </span>
                  <span className="text-xs text-[#806f65]">Owner</span>
                </div>
                {sharedProfiles.map((person) => (
                  <div key={person.id} className="flex items-center gap-2.5 py-2">
                    <span className="profile-avatar !size-8 !bg-[#e8f4ec] !text-xs !text-[#397452]">
                      {person.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#49362b]">
                      {person.name}
                    </span>
                    <form action={unshareDoc.bind(null, id, person.id)}>
                      <button
                        type="submit"
                        aria-label={`Remove ${person.name}'s access`}
                        className="rounded-md px-2 py-1 text-xs text-[#8b786d] transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600"
                      >
                        Remove
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="mb-4 rounded-xl border border-[#ecdfd7] bg-white px-4 py-3 text-sm text-[#806f65]">
            Shared with you by{" "}
            <span className="font-semibold text-[#382820]">
              {names.get(doc.ownerId) ?? "a collaborator"}
            </span>
          </div>
        )}
        <Editor id={id} title={doc.title} content={doc.content as object} />
      </div>
    </div>
  );
}
