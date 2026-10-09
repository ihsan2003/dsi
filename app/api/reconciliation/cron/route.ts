export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculerReconciliation } from "@/lib/reconciliation-core";
import { construireRapportHtml, resumeTexte } from "@/lib/rapport-reconciliation";

/**
 * Point d'entrée pour l'automatisation planifiée (Point 6).
 * Protégé par un secret partagé (en-tête x-cron-secret ou ?secret=), PAS par une session.
 * Calcule la réconciliation courante, enregistre une capture (origine=AUTO) pour la tendance,
 * et renvoie la synthèse + le HTML du rapport afin que la tâche planifiée puisse l'envoyer par e-mail.
 */
export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const fourni = req.headers.get("x-cron-secret") || searchParams.get("secret") || "";
  const attendu = process.env.CRON_SECRET || "";
  if (!attendu || fourni !== attendu) {
    return NextResponse.json({ error: "Secret invalide" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const seuilJours = Math.max(1, Number(body?.seuil) || 90);
  const withHtml = body?.html !== false;

  const { ecarts, stats } = await calculerReconciliation(seuilJours);
  const scores = ecarts.map((e) => e.scoreRisque ?? 0);
  const scoreMax = scores.length ? Math.max(...scores) : 0;
  const scoreMoyen = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const n = (k: string) => Number((stats as any)[k] ?? 0);

  const snapshot = await prisma.snapshotReconciliation.create({
    data: {
      origine: "AUTO",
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
      creePar: "automatisation",
    },
  });

  const rssi = await prisma.user.findMany({ where: { role: "RSSI", actif: true }, select: { email: true, name: true } });

  return NextResponse.json({
    ok: true,
    snapshotId: snapshot.id,
    date: snapshot.dateSnapshot,
    resume: resumeTexte(stats as any),
    stats,
    topEcarts: ecarts.slice(0, 20).map((e) => ({
      type: e.type,
      criticite: e.criticite,
      scoreRisque: e.scoreRisque,
      cible: e.utilisateurNom || e.utilisateur || e.compteIdentifiant,
      application: e.application,
      role: e.role,
      detail: e.detail,
    })),
    destinatairesRssi: rssi.map((u) => u.email).filter(Boolean),
    html: withHtml ? construireRapportHtml(ecarts, stats as any, { titreApp: "Gestion des Habilitations" }) : undefined,
  });
}
