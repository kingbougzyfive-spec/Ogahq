"use client";
import { authClient } from "@/lib/client";

export default function SignOut() {
  return (
    <button className="underline" onClick={async () => { await authClient.signOut(); location.assign("/login"); }}>Sign out</button>
  );
}
