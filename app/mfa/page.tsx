"use client";
import { useState } from "react";
import QRCode from "qrcode";
import { authClient, button, field } from "@/lib/client";

export default function Mfa() {
  const [setup, setSetup] = useState<{ qr: string; key: string; codes: string[] }>();
  const [error, setError] = useState("");

  async function start(form: FormData) {
    const { data, error } = await authClient.twoFactor.enable({ password: String(form.get("password")) });
    if (error || !data || !("totpURI" in data)) return setError(error?.message ?? "Could not start setup. Sign in first.");
    setError("");
    setSetup({ qr: await QRCode.toDataURL(data.totpURI), key: new URL(data.totpURI).searchParams.get("secret") ?? "", codes: data.backupCodes });
  }

  async function confirm(form: FormData) {
    const { error } = await authClient.twoFactor.verifyTotp({ code: String(form.get("code")).trim() });
    if (error) return setError(error.message ?? "That code did not work.");
    await authClient.revokeOtherSessions();
    location.assign("/admin");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-semibold">Set up two-step sign in</h1>
      {!setup ? (
        <form action={start} className="mt-6">
          <label className="block">Your password<input className={field} name="password" type="password" required /></label>
          <button className={button}>Continue</button>
        </form>
      ) : (
        <form action={confirm} className="mt-6">
          <img src={setup.qr} alt="QR code for your authenticator app" />
          <p className="mt-4 break-all">Cannot scan? Enter this setup key: <code className="font-bold">{setup.key}</code></p>
          <p className="mt-4">Save these recovery codes now. Each works once.</p>
          <pre className="mt-2">{setup.codes.join("\n")}</pre>
          <label className="mt-4 block">Code from your app<input className={field} name="code" inputMode="numeric" required /></label>
          <button className={button}>Turn on</button>
        </form>
      )}
      <p role="alert" className="mt-4">{error}</p>
    </main>
  );
}
