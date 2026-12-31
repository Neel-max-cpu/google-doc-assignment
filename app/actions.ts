"use server";
import { and, eq, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "../lib/db";
import { documents, shares, users } from "../lib/schema";
import { requireUser, setUser } from "../lib/session";
import { getDoc } from "../lib/docs";
import { newUserSchema, shareTargetSchema, shareTargetsSchema } from "../lib/users";

export async function login(form: FormData) {
  const parsed = z.string().min(1).safeParse(form.get("user"));
  if (!parsed.success) redirect("/");
  const id = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.id, id));
  if (user) await setUser(user.id);
  redirect(user ? "/docs" : "/");
}

export type CreateUserState = {
  error?: string;
  name?: string;
  description?: string;
};

export async function createUser(
  _previousState: CreateUserState,
  form: FormData,
): Promise<CreateUserState> {
  const parsed = newUserSchema.safeParse({
    name: form.get("name"),
    description: form.get("description"),
  });
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Check the details and try again.",
      name: String(form.get("name") ?? ""),
      description: String(form.get("description") ?? ""),
    };
  }

  const id = randomUUID();
  const [user] = await db
    .insert(users)
    .values({ id, ...parsed.data })
    .returning({ id: users.id });
  await setUser(user.id);
  redirect("/docs");
}

export async function createDoc(
  title = "Untitled",
  content: object = { type: "doc", content: [{ type: "paragraph" }] },
) {
  const ownerId = await requireUser();
  const [doc] = await db
    .insert(documents)
    .values({ ownerId, title: title.slice(0, 120) || "Untitled", content })
    .returning();
  redirect(`/docs/${doc.id}`);
}
const Patch = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  content: z.looseObject({ type: z.literal("doc") }).optional(),
});
export async function saveDoc(id: string, patch: unknown) {
  const user = await requireUser();
  if (!(await getDoc(id, user))) throw new Error("No access");
  await db
    .update(documents)
    .set({ ...Patch.parse(patch), updatedAt: new Date() })
    .where(eq(documents.id, id));
}
export async function shareDoc(id: string, form: FormData) {
  const user = await requireUser();
  const parsed = shareTargetsSchema.safeParse(form.getAll("users"));
  if (!parsed.success) throw new Error("Choose a valid user to share with");
  const targets = [...new Set(parsed.data)];
  if (targets.includes(user)) throw new Error("You cannot share a document with yourself");
  const doc = await getDoc(id, user);
  if (!doc || doc.ownerId !== user)
    throw new Error("Only the owner can share");
  const matchingProfiles = await db
    .select({ id: users.id })
    .from(users)
    .where(inArray(users.id, targets));
  if (matchingProfiles.length !== targets.length)
    throw new Error("One or more selected profiles are no longer available");
  await db
    .insert(shares)
    .values(targets.map((target) => ({ documentId: id, userId: target })))
    .onConflictDoNothing();
  revalidatePath(`/docs/${id}`);
}

export async function unshareDoc(id: string, targetId: string, _form: FormData) {
  const user = await requireUser();
  const target = shareTargetSchema.safeParse(targetId);
  const doc = await getDoc(id, user);
  if (!target.success || !doc || doc.ownerId !== user || target.data === user)
    throw new Error("Only the owner can remove a collaborator");
  await db
    .delete(shares)
    .where(and(eq(shares.documentId, id), eq(shares.userId, target.data)));
  revalidatePath(`/docs/${id}`);
}
