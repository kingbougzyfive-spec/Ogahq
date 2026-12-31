import { createAuthClient } from "better-auth/react";
import { twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [twoFactorClient()] });
export const field = "mt-2 block w-full rounded border border-line bg-transparent p-3";
export const button = "mt-4 rounded bg-accent px-4 py-3 text-paper disabled:opacity-50";
