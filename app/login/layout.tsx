import { connection } from "next/server";
import { ensureAdmin } from "@/lib/ensure-admin";

export const metadata = { robots: { index: false } };

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const problem = await ensureAdmin();
  return (
    <>
      {problem && <p role="alert" className="mx-auto max-w-sm px-6 pt-6 font-semibold">{problem}</p>}
      {children}
    </>
  );
}
