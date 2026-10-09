export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const ADMIN = "ADMIN_SI";
const RSSI = "RSSI";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const [regles, evaluations, evenements] = await Promise.all([
    prisma.regleConformite.findMany({ orderBy: { code: "asc" } }),
    prisma.evaluationRisque.findMany({ orderBy: { dateEvaluation: "desc" } }),
    prisma.evenementSecurite.findMany({ orderBy: { createdAt: "desc" }, take: 300 }),
  ]);

  const stats = {
    regles: regles.length,
    reglesActives: regles.filter((r) => r.statut === "ACTIVE").length,
    evaluations: evaluations.length,
    risquesCritiques: evaluations.filter(
      (e) => e.niveauRisque === "ELEVE" || e.niveauRisque === "CRITIQUE"
    ).length,
    evenements: evenements.length,
    evenementsOuverts: evenements.filter(
      (e) => e.statut === "NOUVEAU" || e.statut === "EN_COURS"
    ).length,
  };

  return NextResponse.json({ regles, evaluations, evenements, stats });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== ADMIN) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  const body = await req.json();
  const { entite } = body;
  const userId = Number((session.user as any).id);
  const nom = (session.user as any).name ?? "Administrateur SI";

  try {
    if (entite === "regle") {
      const regle = await prisma.regleConformite.create({
        data: {
          code: body.code,
          nom: body.nom,
          description: body.description || null,
          categorie: body.categorie || "ACCES",
          reference: body.reference || null,
          severite: body.severite || "MOYENNE",
          statut: body.statut || "ACTIVE",
        },
      });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "CREATION_REGLE_CONFORMITE",
          entityType: "REGLE_CONFORMITE",
          cible: regle.code,
          details: `Règle de conformité créée par ${nom}`,
        },
      });
      return NextResponse.json({ regle });
    }

    if (entite === "evaluation") {
      const evaluation = await prisma.evaluationRisque.create({
        data: {
          titre: body.titre,
          description: body.description || null,
          cible: body.cible || null,
          categorie: body.categorie || null,
          niveauRisque: body.niveauRisque || "MOYEN",
          probabilite: body.probabilite || null,
          impact: body.impact || null,
          mesureAttenuation: body.mesureAttenuation || null,
          statut: body.statut || "OUVERTE",
          evaluateur: body.evaluateur || nom,
        },
      });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "CREATION_EVALUATION_RISQUE",
          entityType: "EVALUATION_RISQUE",
          cible: evaluation.titre,
          details: `Évaluation de risque créée par ${nom}`,
        },
      });
      return NextResponse.json({ evaluation });
    }

    if (entite === "evenement") {
      const evenement = await prisma.evenementSecurite.create({
        data: {
          type: body.type || "INCIDENT",
          source: body.source || null,
          severite: body.severite || "INFO",
          description: body.description || null,
          statut: body.statut || "NOUVEAU",
          utilisateurConcerne: body.utilisateurConcerne || null,
        },
      });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "CREATION_EVENEMENT_SECURITE",
          entityType: "EVENEMENT_SECURITE",
          cible: evenement.type,
          details: `Événement de sécurité enregistré par ${nom}`,
        },
      });
      return NextResponse.json({ evenement });
    }

    return NextResponse.json({ error: "Entité inconnue" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.code === "P2002" ? "Ce code existe déjà." : "Erreur lors de la création." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== ADMIN) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  const body = await req.json();
  const { entite, id } = body;
  const userId = Number((session.user as any).id);
  const nid = Number(id);

  try {
    if (entite === "regle") {
      const { entite: _e, id: _i, ...data } = body;
      const regle = await prisma.regleConformite.update({ where: { id: nid }, data });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "MODIFICATION_REGLE_CONFORMITE",
          entityType: "REGLE_CONFORMITE",
          cible: regle.code,
          details: `Règle ${regle.code} modifiée`,
        },
      });
      return NextResponse.json({ regle });
    }
    if (entite === "evaluation") {
      const { entite: _e, id: _i, ...data } = body;
      const evaluation = await prisma.evaluationRisque.update({ where: { id: nid }, data });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "MODIFICATION_EVALUATION_RISQUE",
          entityType: "EVALUATION_RISQUE",
          cible: evaluation.titre,
          details: `Évaluation « ${evaluation.titre} » mise à jour`,
        },
      });
      return NextResponse.json({ evaluation });
    }
    if (entite === "evenement") {
      const { entite: _e, id: _i, ...data } = body;
      const evenement = await prisma.evenementSecurite.update({ where: { id: nid }, data });
      await prisma.journalAudit.create({
        data: {
          userId,
          action: "MODIFICATION_EVENEMENT_SECURITE",
          entityType: "EVENEMENT_SECURITE",
          cible: evenement.type,
          details: `Événement de sécurité mis à jour (${evenement.statut})`,
        },
      });
      return NextResponse.json({ evenement });
    }
    return NextResponse.json({ error: "Entité inconnue" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la mise à jour." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== ADMIN) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const entite = searchParams.get("entite");
  const id = searchParams.get("id");
  const userId = Number((session.user as any).id);
  if (!id || !entite) {
    return NextResponse.json({ error: "Paramètres manquants" }, { status: 400 });
  }
  const nid = Number(id);

  try {
    if (entite === "regle") {
      const r = await prisma.regleConformite.delete({ where: { id: nid } });
      await prisma.journalAudit.create({
        data: { userId, action: "SUPPRESSION_REGLE_CONFORMITE", entityType: "REGLE_CONFORMITE", cible: r.code, details: `Règle ${r.code} supprimée` },
      });
      return NextResponse.json({ ok: true });
    }
    if (entite === "evaluation") {
      const ev = await prisma.evaluationRisque.delete({ where: { id: nid } });
      await prisma.journalAudit.create({
        data: { userId, action: "SUPPRESSION_EVALUATION_RISQUE", entityType: "EVALUATION_RISQUE", cible: ev.titre, details: `Évaluation « ${ev.titre} » supprimée` },
      });
      return NextResponse.json({ ok: true });
    }
    if (entite === "evenement") {
      const ev = await prisma.evenementSecurite.delete({ where: { id: nid } });
      await prisma.journalAudit.create({
        data: { userId, action: "SUPPRESSION_EVENEMENT_SECURITE", entityType: "EVENEMENT_SECURITE", cible: ev.type, details: `Événement de sécurité supprimé` },
      });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Entité inconnue" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la suppression." }, { status: 400 });
  }
}
