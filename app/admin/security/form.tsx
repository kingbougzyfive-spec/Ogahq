"use client";
import { useState } from "react";
import { authClient, button, field } from "@/lib/client";

export default function PasswordForm() {
  const [message, setMessage] = useState("");

  async function change(form: FormData) {
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("current")),
      newPassword: String(form.get("next")),
      revokeOtherSessions: true,
    });
    setMessage(error ? error.message ?? "Password not changed." : "Password changed.");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold">Change password</h1>
      <form action={change} className="mt-6 space-y-4">
        <label className="block">Current password<input className={field} name="current" type="password" required /></label>
        <label className="block">New password (12+ characters)<input className={field} name="next" type="password" minLength={12} required /></label>
        <button className={button}>Change password</button>
      </form>
      <p role="status" className="mt-4">{message}</p>
    </main>
  );
}
