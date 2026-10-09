export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Remediation directe depuis un ecart de reconciliation.
 * - REVOQUER : revoque une habilitation active (droit fantome, droit dormant...).
 * - EXCEPTION : cree une exception justifiee et tracee pour accepter le risque.
 * Reserve RSSI / Administrateur SI.
 */

function estAutorise(role: string | undefined) {
  return role === "ADMIN_SI" || role === "RSSI";
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const user = session.user as any;
  if (!estAutorise(user.role))
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || !body.action) return NextResponse.json({ error: "Action manquante" }, { status: 400 });

  // ------------------ REVOQUER une habilitation ------------------
  if (body.action === "REVOQUER") {
    const id = Number(body.habilitationId);
    if (!id || isNaN(id)) return NextResponse.json({ error: "habilitationId invalide" }, { status: 400 });

    const hab = await prisma.habilitation.findUnique({ where: { id } });
    if (!hab) return NextResponse.json({ error: "Habilitation introuvable" }, { status: 404 });
    if (hab.statut === "REVOQUEE")
      return NextResponse.json({ error: "Habilitation déjà révoquée" }, { status: 400 });

    const motif = (body.motif || "Révocation suite à écart de réconciliation").toString();
    const updated = await prisma.habilitation.update({
      where: { id },
      data: { statut: "REVOQUEE", motifRevocation: motif, dateRevocation: new Date() },
    });

    const beneficiaire = await prisma.user.findUnique({
      where: { id: hab.beneficiaireId },
      select: { name: true },
    });
    await prisma.revocation.create({
      data: {
        habilitationId: id,
        type: "REVOCATION",
        motif,
        applicationLibelle: hab.applicationLibelle,
        beneficiaireNom: beneficiaire?.name ?? undefined,
        effectueePar: String(user.id),
        effectueeParNom: user.name ?? undefined,
      },
    });
    try {
      await prisma.journalAudit.create({
        data: {
          userId: Number(user.id),
          action: "REVOCATION_HABILITATION",
          entityType: "HABILITATION",
          cible: String(id),
          details: `Remediation réconciliation : ${hab.applicationLibelle} - ${hab.profil} (${motif})`,
        },
      });
    } catch { /* non bloquant */ }

    return NextResponse.json({ ok: true, habilitation: updated });
  }

  // ------------------ CREER une exception justifiee ------------------
  if (body.action === "EXCEPTION") {
    const beneficiaireId = body.beneficiaireId ? Number(body.beneficiaireId) : null;
    const motif = (body.motif || "").toString().trim();
    const descriptionRisque = (body.descriptionRisque || "").toString().trim();
    const controlesCompensatoires = (body.controlesCompensatoires || "").toString().trim();
    const dateFin = body.dateFin ? new Date(body.dateFin) : null;

    if (!motif) return NextResponse.json({ error: "Motif obligatoire" }, { status: 400 });
    if (!descriptionRisque)
      return NextResponse.json({ error: "Description du risque obligatoire" }, { status: 400 });
    if (!controlesCompensatoires)
      return NextResponse.json({ error: "Contrôles compensatoires obligatoires" }, { status: 400 });
    if (!dateFin || isNaN(dateFin.getTime()))
      return NextResponse.json({ error: "Date de fin obligatoire" }, { status: 400 });

    const annee = new Date().getFullYear();
    const count = await prisma.exception.count();
    const numero = `EXC-${annee}-${String(count + 1).padStart(3, "0")}`;

    const exc = await prisma.exception.create({
      data: {
        numero,
        beneficiaireId,
        motif,
        descriptionRisque,
        controlesCompensatoires,
        approuveePar: String(user.id),
        approuveeParNom: user.name ?? undefined,
        dateFin,
        statut: "ACTIVE",
      },
    });
    try {
      await prisma.journalAudit.create({
        data: {
          userId: Number(user.id),
          action: "CREATION_EXCEPTION",
          entityType: "Exception",
          cible: numero,
          details: `Remediation réconciliation : ${motif}`,
        },
      });
    } catch { /* non bloquant */ }

    return NextResponse.json({ ok: true, exception: exc });
  }

  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
}
