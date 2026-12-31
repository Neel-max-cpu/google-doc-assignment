import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { documents, shares, users } from "../../lib/schema";
import { requireUser } from "../../lib/session";
import { createDoc } from "../actions";
import Upload from "./upload";

function DocumentList({
  documents: list,
  ownerNames,
  shared = false,
}: {
  documents: { id: string; title: string; updatedAt: Date }[];
  ownerNames?: Map<string, string>;
  shared?: boolean;
}) {
  if (!list.length) {
    return (
      <p className="px-5 py-8 text-center text-sm text-[#958279]">
        Nothing here yet. Create or share a document to get started.
      </p>
    );
  }
  return (
    <div className="divide-y divide-[#f1e7e1]">
      {list.map((doc) => (
        <Link
          key={doc.id}
          href={`/docs/${doc.id}`}
          className="document-row group"
        >
          <span
            className={`document-icon ${shared ? "document-icon-shared" : ""}`}
            aria-hidden="true"
          >
            {shared ? "↗" : "▤"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[#382820] group-hover:text-[#99420d]">
              {doc.title}
            </span>
            <span className="mt-1 block truncate text-xs text-[#8b786d]">
              {shared
                ? `Shared by ${ownerNames?.get(doc.id) ?? "a collaborator"} · Can edit`
                : "Private · Owned by you"}
            </span>
          </span>
          <span className="hidden text-xs text-[#917e73] sm:block">
            {doc.updatedAt.toLocaleDateString()}
          </span>
          <span className="ml-3 text-[#aa8d7b]" aria-hidden="true">
            ›
          </span>
        </Link>
      ))}
    </div>
  );
}

export default async function Docs() {
  const user = await requireUser();
  const [profileResult, owned, sharedRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, user)),
    db
      .select()
      .from(documents)
      .where(eq(documents.ownerId, user))
      .orderBy(desc(documents.updatedAt)),
    db
      .select({ document: documents, owner: users })
      .from(shares)
      .innerJoin(documents, eq(shares.documentId, documents.id))
      .innerJoin(users, eq(documents.ownerId, users.id))
      .where(eq(shares.userId, user))
      .orderBy(desc(documents.updatedAt)),
  ]);
  const profile = profileResult[0];
  const shared = sharedRows.map((row) => row.document);
  const ownerNames = new Map(
    sharedRows.map((row) => [row.document.id, row.owner.name]),
  );

  return (
    <div className="min-h-[calc(100vh-3rem)]">
      <header className="flex items-center justify-between border-b border-[#eee2dc] px-6 py-5 sm:px-10">
        <Link href="/docs" className="brand-mark">
          <span className="brand-icon">F</span> folio
        </Link>
        <div className="flex items-center gap-3">
          <span className="profile-avatar profile-avatar-small">
            {profile?.name.charAt(0).toUpperCase() ?? "?"}
          </span>
          <span className="hidden text-sm font-medium text-[#514036] sm:block">
            {profile?.name ?? user}
          </span>
          <Link href="/" className="button-secondary !px-3 !py-2 text-xs">
            Switch profile
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-12">
        <section className="flex flex-col justify-between gap-6 rounded-2xl bg-[linear-gradient(120deg,#f8e9df_0%,#fbf5ef_55%,#e8f3ed_100%)] p-6 sm:flex-row sm:items-end sm:p-8">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> YOUR WORKSPACE
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#2b211c]">
              All documents
            </h1>
            <p className="mt-2 text-sm text-[#806f65]">
              Create something new, import a file as an editable document, or
              pick up where you left off.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <form
              action={async () => {
                "use server";
                await createDoc();
              }}
            >
              <button className="button-primary">
                <span aria-hidden="true">＋</span> New document
              </button>
            </form>
            <Upload />
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">My documents</h2>
            <span className="section-count">
              {owned.length} {owned.length === 1 ? "document" : "documents"}
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#ecdfd7] bg-white">
            <DocumentList documents={owned} />
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Shared with me</h2>
            <span className="section-count">
              {shared.length} {shared.length === 1 ? "document" : "documents"}
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#ecdfd7] bg-white">
            <DocumentList documents={shared} ownerNames={ownerNames} shared />
          </div>
        </section>
      </div>
    </div>
  );
}
