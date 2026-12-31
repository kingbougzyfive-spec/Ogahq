import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (existsSync(".env.local")) {
  console.log(".env.local already exists. Nothing changed.");
} else {
  const secret = () => randomBytes(32).toString("base64url");
  const out = readFileSync(".env.example", "utf8")
    .replace("AUTH_SECRET=", "AUTH_SECRET=" + secret())
    .replace("ADMIN_BOOTSTRAP_SECRET=", "ADMIN_BOOTSTRAP_SECRET=" + secret());
  writeFileSync(".env.local", out, { mode: 0o600 });
  console.log("Created .env.local. Now add MONGODB_URI and ADMIN_BOOTSTRAP_EMAIL.");
}
