import { requirePartner } from "@/lib/guard";
import PasswordForm from "../../admin/security/form";

export default async function Security() {
  await requirePartner();
  return <PasswordForm />;
}
