export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculerReconciliation } from "@/lib/reconciliation-core";

/**
 * Suivi de tendance des écarts de réconciliation dans le temps (Point 4).
 *  GET  : historique des captures (snapshots), ordre chronologique.
 *  POST : calcule l'état courant et enregistre une nouvelle capture.
 *  DELETE?id= : supprime une capture.
 */

async function garde() {
  const session = await auth();
  if (!session?.user) return { err: NextResponse.json({ error: "Non authentifié" }, { status: 401 }) };
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI" && role !== "RSSI")
    return { err: NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 }) };
  return { session };
}

export async function GET() {
  const g = await garde();
  if (g.err) return g.err;
  const snapshots = await prisma.snapshotReconciliation.findMany({
    orderBy: { dateSnapshot: "asc" },
    take: 180,
  });
  return NextResponse.json({ snapshots });
}

export async function POST(req: Request) {
  const g = await garde();
  if (g.err) return g.err;
  const body = await req.json().catch(() => ({}));
  const seuilJours = Math.max(1, Number(body?.seuil) || 90);
  const creePar = ((g.session!.user as any).email as string) || null;

  const { ecarts, stats } = await calculerReconciliation(seuilJours);
  const scores = ecarts.map((e) => e.scoreRisque ?? 0);
  const scoreMax = scores.length ? Math.max(...scores) : 0;
  const scoreMoyen = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const n = (k: string) => Number((stats as any)[k] ?? 0);

  const snapshot = await prisma.snapshotReconciliation.create({
    data: {
      origine: "MANUEL",
      seuilJours,
      totalEcarts: n("totalEcarts"),
      critiques: n("critiques"),
      eleves: n("eleves"),
      moyens: n("moyens"),
      faibles: n("faibles"),
      privilegeNonDeclare: n("privilegeNonDeclare"),
      droitNonDeclare: n("droitNonDeclare"),
      droitFantome: n("droitFantome"),
      habilitationDormante: n("habilitationDormante"),
      compteNonUtilise: n("compteNonUtilise"),
      activiteSansHab: n("activiteSansHab"),
      ecartPrivilege: n("ecartPrivilege"),
      titulaireInvalide: n("titulaireInvalide"),
      compteSansHab: n("compteSansHab"),
      habSansCompte: n("habSansCompte"),
      scoreMax,
      scoreMoyen,
      creePar,
    },
  });

  return NextResponse.json({ ok: true, snapshot });
}

export async function DELETE(req: Request) {
  const g = await garde();
  if (g.err) return g.err;
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 });
  await prisma.snapshotReconciliation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
