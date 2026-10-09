export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/auth";

/** Interrogation de l'état de génération du PDF de réconciliation (Point 5). */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ status: "FAILED", error: "Non authentifié" }, { status: 401 });
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI" && role !== "RSSI")
    return NextResponse.json({ status: "FAILED", error: "Accès refusé" }, { status: 403 });

  try {
    const { request_id } = await request.json();
    const statusResponse = await fetch("https://apps.abacus.ai/api/getConvertHtmlToPdfStatus", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
      },
      body: JSON.stringify({ request_id }),
    });
    const statusResult = await statusResponse.json();
    const status = statusResult?.status || "FAILED";
    const result = statusResult?.result || null;
    if (status === "SUCCESS") {
      if (result && result.result) return NextResponse.json({ status, pdf_base64: result.result });
      return NextResponse.json({ status: "FAILED", error: "Génération terminée sans données" });
    }
    if (status === "FAILED") return NextResponse.json({ status, error: result?.error || "Échec de génération" });
    return NextResponse.json({ status });
  } catch (e) {
    console.error("Erreur statut PDF réconciliation:", e);
    return NextResponse.json({ status: "FAILED", error: "Erreur de vérification du statut" }, { status: 500 });
  }
}
