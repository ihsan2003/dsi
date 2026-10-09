export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Import et consultation de l'ETAT DES ATTRIBUTIONS REELLES des referentiels du SI.
 * Contrairement aux journaux d'activite (usage), il s'agit ici de l'appartenance
 * effective : membres des groupes AD, roles Nutanix/Sophos par compte, etc.
 * Ces exports (CSV d'appartenance de chaque systeme) sont charges periodiquement
 * puis rapproches des comptes, utilisateurs et roles declares dans le systeme DSI,
 * afin de detecter les droits non declares, les droits fantomes et les ajouts non
 * declares a un groupe privilegie.
 */

type LigneImport = {
  compteIdentifiant: string;
  utilisateurEmail?: string | null;
  roleCode?: string | null;
  roleNom?: string | null;
  application?: string | null;
  privilegie?: string | boolean | null;
  dateConstat?: string | null; // ISO ou date parsable
};

function estAutorise(role: string | undefined) {
  return role === "ADMIN_SI" || role === "RSSI";
}

// Mots-cles designant un groupe/role privilegie (droit critique)
const MOTS_PRIVILEGE = [
  "domain admin",
  "enterprise admin",
  "schema admin",
  "administrateurs",
  "administrator",
  "admins du domaine",
  "super admin",
  "super_admin",
  "root",
  "sudo",
  "privilegi", // privilege / privilegie
  "_admin",
  "fw_admin",
  "central_admin",
  "cluster admin",
  "prism admin",
];

function detecterPrivilege(explicite: string | boolean | null | undefined, roleCode: string, roleNom: string): boolean {
  if (explicite === true) return true;
  if (typeof explicite === "string") {
    const v = explicite.trim().toLowerCase();
    if (["oui", "yes", "true", "1", "vrai", "privilegie", "privilégié", "o", "y"].includes(v)) return true;
    if (["non", "no", "false", "0", "faux", "n"].includes(v)) return false;
  }
  const cible = `${roleCode} ${roleNom}`.toLowerCase();
  return MOTS_PRIVILEGE.some((m) => cible.includes(m));
}

// ---------------- GET : historique des imports + statistiques ----------------
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!estAutorise((session.user as any).role))
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const imports = await prisma.importAttribution.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { attributions: true } } },
  });

  const [total, parSource, rapprochees, nonRapprochees, privilegiees] = await Promise.all([
    prisma.attributionReelle.count(),
    prisma.attributionReelle.groupBy({ by: ["source"], _count: { _all: true } }),
    prisma.attributionReelle.count({ where: { utilisateurId: { not: null } } }),
    prisma.attributionReelle.count({ where: { utilisateurId: null } }),
    prisma.attributionReelle.count({ where: { privilegie: true } }),
  ]);

  return NextResponse.json({
    imports: imports.map((i) => ({
      id: i.id,
      source: i.source,
      nomFichier: i.nomFichier,
      nbLignes: i.nbLignes,
      nbRapproches: i.nbRapproches,
      importePar: i.importePar,
      createdAt: i.createdAt,
      nbAttributions: i._count.attributions,
    })),
    stats: {
      totalImports: imports.length,
      totalAttributions: total,
      rapprochees,
      nonRapprochees,
      privilegiees,
      parSource: parSource.map((s) => ({ source: s.source, total: s._count._all })),
    },
  });
}

// ---------------- POST : import d'un lot d'attributions ----------------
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
  const nomFichier: string = (body.nomFichier || "attributions.csv").toString();
  if (!source) return NextResponse.json({ error: "Source (système) obligatoire" }, { status: 400 });

  const lignes: LigneImport[] = body.lignes;

  // Pre-chargement des index de rapprochement
  const [users, comptes, roles] = await Promise.all([
    prisma.user.findMany({ select: { id: true, email: true } }),
    prisma.compteApplicatif.findMany({ select: { id: true, identifiant: true, titulaireId: true } }),
    prisma.role.findMany({ select: { id: true, code: true, nom: true, privilegie: true } }),
  ]);
  const userByEmail = new Map(users.map((u) => [(u.email || "").toLowerCase(), u.id]));
  const compteByIdent = new Map(comptes.map((c) => [c.identifiant.toLowerCase(), c]));
  const roleByCode = new Map(roles.map((r) => [(r.code || "").toLowerCase(), r]));
  const roleByNom = new Map(roles.map((r) => [(r.nom || "").toLowerCase(), r]));

  const now = new Date();
  const records: {
    source: string; compteIdentifiant: string; utilisateurEmail: string | null;
    roleCode: string | null; roleNom: string | null; privilegie: boolean;
    application: string | null; dateConstat: Date; utilisateurId: number | null;
    compteId: number | null; roleId: number | null;
  }[] = [];

  let nbRapproches = 0;

  for (const l of lignes) {
    const ident = (l.compteIdentifiant || "").toString().trim();
    if (!ident) continue;
    let d = l.dateConstat ? new Date(l.dateConstat) : now;
    if (isNaN(d.getTime())) d = now;

    const email = (l.utilisateurEmail || "").toString().trim() || null;
    const roleCode = (l.roleCode || "").toString().trim() || null;
    const roleNom = (l.roleNom || "").toString().trim() || null;
    const application = (l.application || "").toString().trim() || null;

    const compte = compteByIdent.get(ident.toLowerCase());
    let userId: number | null = null;
    if (email && userByEmail.has(email.toLowerCase())) userId = userByEmail.get(email.toLowerCase())!;
    else if (compte?.titulaireId) userId = compte.titulaireId;
    if (userId) nbRapproches++;

    // Rapprochement du role declare (par code puis par nom)
    let roleMatch = roleCode ? roleByCode.get(roleCode.toLowerCase()) : undefined;
    if (!roleMatch && roleNom) roleMatch = roleByNom.get(roleNom.toLowerCase());
    if (!roleMatch && roleCode) roleMatch = roleByNom.get(roleCode.toLowerCase());

    const priv = detecterPrivilege(l.privilegie ?? null, roleCode || "", roleNom || "") || (roleMatch?.privilegie ?? false);

    records.push({
      source,
      compteIdentifiant: ident,
      utilisateurEmail: email,
      roleCode,
      roleNom,
      privilegie: priv,
      application,
      dateConstat: d,
      utilisateurId: userId,
      compteId: compte?.id ?? null,
      roleId: roleMatch?.id ?? null,
    });
  }

  if (records.length === 0)
    return NextResponse.json({ error: "Aucune ligne valide (identifiant de compte manquant)" }, { status: 400 });

  const importePar = (session.user as any).name || (session.user as any).email || null;

  const lot = await prisma.importAttribution.create({
    data: { source, nomFichier, nbLignes: records.length, nbRapproches, importePar },
  });

  const withImport = records.map((r) => ({ ...r, importId: lot.id }));
  const CHUNK = 500;
  for (let i = 0; i < withImport.length; i += CHUNK) {
    await prisma.attributionReelle.createMany({ data: withImport.slice(i, i + CHUNK) });
  }

  try {
    await prisma.journalAudit.create({
      data: {
        userId: (session.user as any).id ? Number((session.user as any).id) : users[0]?.id ?? 1,
        action: "IMPORT_ATTRIBUTIONS",
        entityType: "ImportAttribution",
        cible: `${source} — ${nomFichier}`,
        details: `${records.length} attributions importées, ${nbRapproches} rapprochées`,
      },
    });
  } catch { /* non bloquant */ }

  return NextResponse.json({
    ok: true,
    importId: lot.id,
    nbLignes: records.length,
    nbRapproches,
    nbNonRapproches: records.length - nbRapproches,
    nbPrivilegiees: records.filter((r) => r.privilegie).length,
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

  await prisma.importAttribution.delete({ where: { id } }); // cascade sur attributions
  return NextResponse.json({ ok: true });
}
