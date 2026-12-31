import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

export default async function Dashboard() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  redirect(!session ? "/login" : session.user.role === "partner" ? "/partner" : session.user.role === "customer" ? "/account" : "/admin");
}
