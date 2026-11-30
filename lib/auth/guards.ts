import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "./session";

export const homeFor = (role: SessionUser["role"]) => (role === "hr" ? "/hr" : "/beranda");

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}
export async function requireEmployee(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "employee") redirect(homeFor(user.role));
  return user;
}
export async function requireHr(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "hr") redirect(homeFor(user.role));
  return user;
}
