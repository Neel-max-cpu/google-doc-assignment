import { db } from "../lib/db";
import { users } from "../lib/schema";
await db
  .insert(users)
  .values([
    { id: "asha", name: "Asha", description: "Product lead" },
    { id: "ben", name: "Ben", description: "Design editor" },
    { id: "chen", name: "Chen", description: "Researcher" },
  ])
  .onConflictDoNothing();
