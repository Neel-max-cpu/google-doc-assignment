import { cookies } from "next/headers";
import { createHmac } from "crypto";
import { redirect } from "next/navigation";
const sign = (v: string) => {
  const key = process.env.SESSION_SECRET;
  if (!key) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", key).update(v).digest("hex");
};
export async function setUser(id: string) {
  (await cookies()).set("session", `${id}.${sign(id)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
}
export async function requireUser() {
  const [id, mac] = (await cookies()).get("session")?.value.split(".") ?? [];
  if (!id || mac !== sign(id)) redirect("/");
  return id;
}
