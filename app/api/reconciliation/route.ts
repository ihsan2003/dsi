export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { calculerReconciliation } from "@/lib/reconciliation-core";

/**
 * Réconciliation des accès — lecture seule.
 * Compare, par triplet (utilisateur + application + rôle), les comptes applicatifs
 * du référentiel SI avec les habilitations effectivement attribuées, l'usage réel
 * (journaux importés) et l'état des attributions réelles (exports d'appartenance).
 * La logique de calcul est mutualisée dans lib/reconciliation-core.ts.
 */
export async function GET(req: Request) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  // Seuil de dormance en jours (défaut 90)
  const seuilJours = Math.max(1, Number(searchParams.get('seuil')) || 90);
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI" && role !== "RSSI") {
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });
  }

  const { ecarts, stats } = await calculerReconciliation(seuilJours);
  return NextResponse.json({ ecarts, stats });
}
