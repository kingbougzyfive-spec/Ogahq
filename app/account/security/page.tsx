import { requireCustomer } from "@/lib/guard";
import PasswordForm from "../../admin/security/form";

export default async function Security() {
  await requireCustomer();
  return <PasswordForm />;
}
