"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient, button, field } from "@/lib/client";

export default function Register() {
  const [error, setError] = useState("");

  async function submit(form: FormData) {
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    if (error) setError(error.message ?? "Could not create the account.");
    else location.assign("/account");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold">Create an account</h1>
      <form action={submit} className="mt-6 space-y-4">
        <label className="block">Name<input className={field} name="name" required maxLength={80} /></label>
        <label className="block">Email<input className={field} name="email" type="email" required /></label>
        <label className="block">Password (12+ characters)<input className={field} name="password" type="password" minLength={12} required /></label>
        <p className="text-sm text-muted">By continuing you accept the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy notice</Link>.</p>
        <button className={button}>Create account</button>
      </form>
      <p role="alert" className="mt-4">{error}</p>
    </main>
  );
}
