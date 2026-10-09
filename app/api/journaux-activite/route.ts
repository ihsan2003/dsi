export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Import et consultation des journaux d'activité des référentiels du SI.
 * Les journaux (export CSV de chaque système : AD, GLPI, Nutanix, Sophos…)
 * sont chargés périodiquement puis rapprochés des comptes applicatifs et
 * des utilisateurs enregistrés, afin d'alimenter la réconciliation par l'usage réel.
 */

type LigneImport = {
  compteIdentifiant: string;
  utilisateurEmail?: string | null;
  application?: string | null;
  action?: string | null;
  resultat?: string | null;
  adresseIp?: string | null;
  dateActivite: string; // ISO ou date parsable
};

function estAutorise(role: string | undefined) {
  return role === "ADMIN_SI" || role === "RSSI";
}

// ---------------- GET : historique des imports + statistiques ----------------
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!estAutorise((session.user as any).role))
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const imports = await prisma.importJournal.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { activites: true } } },
  });

  const [totalActivites, parSource, rapprochees, nonRapprochees, derniere] = await Promise.all([
    prisma.activiteReferentiel.count(),
    prisma.activiteReferentiel.groupBy({ by: ["source"], _count: { _all: true } }),
    prisma.activiteReferentiel.count({ where: { utilisateurId: { not: null } } }),
    prisma.activiteReferentiel.count({ where: { utilisateurId: null } }),
    prisma.activiteReferentiel.findFirst({ orderBy: { dateActivite: "desc" }, select: { dateActivite: true } }),
  ]);

  return NextResponse.json({
    imports: imports.map((i) => ({
      id: i.id,
      source: i.source,
      nomFichier: i.nomFichier,
      nbLignes: i.nbLignes,
      nbRapproches: i.nbRapproches,
      periodeDebut: i.periodeDebut,
      periodeFin: i.periodeFin,
      importePar: i.importePar,
      createdAt: i.createdAt,
      nbActivites: i._count.activites,
    })),
    stats: {
      totalImports: imports.length,
      totalActivites,
      rapprochees,
      nonRapprochees,
      derniereActivite: derniere?.dateActivite ?? null,
      parSource: parSource.map((s) => ({ source: s.source, total: s._count._all })),
    },
  });
}

// ---------------- POST : import d'un lot de journaux ----------------
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!estAutorise((session.user as any).role))
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.lignes) || body.lignes.length === 0) {
    return NextResponse.json({ error: "Aucune ligne à importer" }, { status: 400 });
  }
  const source: string = (body.source || "").toString().trim();
  const nomFichier: string = (body.nomFichier || "import.csv").toString();
  if (!source) return NextResponse.json({ error: "Source (système) obligatoire" }, { status: 400 });

  const lignes: LigneImport[] = body.lignes;

  // Pré-chargement des index de rapprochement
  const [users, comptes] = await Promise.all([
    prisma.user.findMany({ select: { id: true, email: true } }),
    prisma.compteApplicatif.findMany({ select: { id: true, identifiant: true, titulaireId: true } }),
  ]);
  const userByEmail = new Map(users.map((u) => [(u.email || "").toLowerCase(), u.id]));
  const compteByIdent = new Map(comptes.map((c) => [c.identifiant.toLowerCase(), c]));

  // Construction des enregistrements
  const now = new Date();
  const records: {
    source: string; compteIdentifiant: string; utilisateurEmail: string | null;
    application: string | null; action: string | null; resultat: string | null;
    adresseIp: string | null; dateActivite: Date; utilisateurId: number | null; compteId: number | null;
  }[] = [];

  let minDate: Date | null = null;
  let maxDate: Date | null = null;
  let nbRapproches = 0;

  for (const l of lignes) {
    const ident = (l.compteIdentifiant || "").toString().trim();
    if (!ident) continue;
    let d = l.dateActivite ? new Date(l.dateActivite) : now;
    if (isNaN(d.getTime())) d = now;
    if (!minDate || d < minDate) minDate = d;
    if (!maxDate || d > maxDate) maxDate = d;

    const email = (l.utilisateurEmail || "").toString().trim() || null;
    const compte = compteByIdent.get(ident.toLowerCase());
    let userId: number | null = null;
    if (email && userByEmail.has(email.toLowerCase())) userId = userByEmail.get(email.toLowerCase())!;
    else if (compte?.titulaireId) userId = compte.titulaireId;
    if (userId) nbRapproches++;

    records.push({
      source,
      compteIdentifiant: ident,
      utilisateurEmail: email,
      application: (l.application || "").toString().trim() || null,
      action: (l.action || "").toString().trim() || null,
      resultat: (l.resultat || "").toString().trim() || null,
      adresseIp: (l.adresseIp || "").toString().trim() || null,
      dateActivite: d,
      utilisateurId: userId,
      compteId: compte?.id ?? null,
    });
  }

  if (records.length === 0)
    return NextResponse.json({ error: "Aucune ligne valide (identifiant de compte manquant)" }, { status: 400 });

  const importePar = (session.user as any).name || (session.user as any).email || null;

  const lot = await prisma.importJournal.create({
    data: {
      source,
      nomFichier,
      nbLignes: records.length,
      nbRapproches,
      periodeDebut: minDate,
      periodeFin: maxDate,
      importePar,
    },
  });

  // Insertion des activités par lots
  const withImport = records.map((r) => ({ ...r, importId: lot.id }));
  const CHUNK = 500;
  for (let i = 0; i < withImport.length; i += CHUNK) {
    await prisma.activiteReferentiel.createMany({ data: withImport.slice(i, i + CHUNK) });
  }

  // Journal d'audit
  try {
    await prisma.journalAudit.create({
      data: {
        userId: (session.user as any).id ? Number((session.user as any).id) : users[0]?.id ?? 1,
        action: "IMPORT_JOURNAL",
        entityType: "ImportJournal",
        cible: `${source} — ${nomFichier}`,
        details: `${records.length} lignes importées, ${nbRapproches} rapprochées`,
      },
    });
  } catch { /* non bloquant */ }

  return NextResponse.json({
    ok: true,
    importId: lot.id,
    nbLignes: records.length,
    nbRapproches,
    nbNonRapproches: records.length - nbRapproches,
  });
}

// ---------------- DELETE : suppression d'un lot ----------------
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!estAutorise((session.user as any).role))
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("importId"));
  if (!id || isNaN(id)) return NextResponse.json({ error: "importId invalide" }, { status: 400 });

  await prisma.importJournal.delete({ where: { id } }); // cascade sur activites
  return NextResponse.json({ ok: true });
}
