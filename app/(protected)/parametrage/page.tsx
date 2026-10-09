import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ParametrageClient from "@/components/parametrage-client";

export default async function ParametragePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI") redirect("/dashboard");
  return <ParametrageClient role={role} />;
}
