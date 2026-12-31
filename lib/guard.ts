import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getAuth } from "./auth";

export const isAdmin = (role?: string | null) => role === "admin" || role === "super_admin";

/** Call in every admin page, action and route handler. Layouts alone are not enough. */
export async function requireAdmin() {
  const requestHeaders = await headers(); // first, so the page is never prerendered
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) redirect("/login");
  if (!isAdmin(session.user.role)) notFound();
  if (!session.user.twoFactorEnabled) redirect("/mfa");
  return session;
}

export async function requirePartner() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) redirect("/login");
  if (session.user.role !== "partner") notFound();
  return session;
}

export async function currentUser() {
  const requestHeaders = await headers();
  return (await getAuth().api.getSession({ headers: requestHeaders }))?.user;
}

export async function requireCustomer() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "customer") redirect("/dashboard");
  return user;
}
