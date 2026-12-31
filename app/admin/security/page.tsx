import { requireAdmin } from "@/lib/guard";
import PasswordForm from "./form";

export default async function Security() {
  await requireAdmin();
  return <PasswordForm />;
}
