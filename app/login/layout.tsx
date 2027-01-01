import { connection } from "next/server";
import { ensureAdmin } from "@/lib/ensure-admin";

export const metadata = { robots: { index: false } };

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  await connection();
  await ensureAdmin();
  return children;
}
