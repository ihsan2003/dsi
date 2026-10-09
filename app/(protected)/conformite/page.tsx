import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ConformiteClient from "@/components/conformite-client";

export default async function ConformitePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI" && role !== "RSSI") redirect("/dashboard");
  return <ConformiteClient role={role} />;
}
