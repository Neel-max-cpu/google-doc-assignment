import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db";
import { documents, shares } from "./schema";
import { canAccess } from "./access";
export async function getDoc(id: string, userId: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [doc] = await db.select().from(documents).where(eq(documents.id, id));
  if (!doc) return null;
  const sharedWith = (await db.select().from(shares).where(eq(shares.documentId, id))).map((s) => s.userId);
  return canAccess(userId, doc.ownerId, sharedWith) ? { ...doc, sharedWith } : null;
}
