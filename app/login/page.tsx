"use client";
import { useState } from "react";
import { authClient, button, field } from "@/lib/client";

export default function Login() {
  const [step, setStep] = useState<"password" | "code">("password");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (step === "password") {
      const { data, error } = await authClient.signIn.email({ email: value("email"), password: String(form.get("password")) });
      if (error) setError(error.message ?? "Sign in failed.");
      else if (data && "twoFactorRedirect" in data) setStep("code");
      else location.assign("/dashboard");
    } else {
      const code = value("code");
      const { error } = /^\d{6}$/.test(code)
        ? await authClient.twoFactor.verifyTotp({ code })
        : await authClient.twoFactor.verifyBackupCode({ code });
      if (error) setError(error.message ?? "That code did not work.");
      else location.assign("/dashboard");
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form action={submit} className="mt-6 space-y-4">
        {step === "password" ? (
          <>
            <label className="block">Email<input className={field} name="email" type="email" autoComplete="username" required /></label>
            <label className="block">Password<input className={field} name="password" type="password" autoComplete="current-password" required /></label>
          </>
        ) : (
          <label className="block">Authenticator or recovery code<input key="code" className={field} name="code" autoComplete="one-time-code" required /></label>
        )}
        <button className={button} disabled={busy}>{step === "password" ? "Sign in" : "Verify code"}</button>
      </form>
      <p role="alert" className="mt-4">{error}</p>
      <a href="/register" className="mt-6 block underline">Create a customer account</a>
    </main>
  );
}
