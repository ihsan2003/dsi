import { prisma } from "@/lib/prisma";

/**
 * Cœur de la réconciliation des accès (déclaré vs réel) — logique pure et réutilisable.
 * Utilisé par la route GET /api/reconciliation, la capture de tendance (snapshot),
 * le rapport PDF/e-mail et la tâche planifiée d'automatisation.
 */

export type Criticite = 'CRITIQUE' | 'ELEVE' | 'MOYEN' | 'FAIBLE'

export type Ecart = {
  type: 'COMPTE_SANS_HABILITATION' | 'HABILITATION_SANS_COMPTE' | 'ECART_PRIVILEGE' | 'TITULAIRE_INVALIDE'
      | 'HABILITATION_DORMANTE' | 'COMPTE_NON_UTILISE' | 'ACTIVITE_SANS_HABILITATION'
      | 'DROIT_NON_DECLARE' | 'DROIT_FANTOME' | 'PRIVILEGE_NON_DECLARE'
  utilisateur: string | null
  utilisateurNom: string | null
  utilisateurActif: boolean | null
  application: string | null
  applicationCode: string | null
  role: string | null
  roleCode: string | null
  compteId: number | null
  compteIdentifiant: string | null
  habilitationId: number | null
  beneficiaireId?: number | null
  privilege: boolean
  detail: string
  derniereActivite?: string | null
  source?: string | null
  scoreRisque?: number
  criticite?: Criticite
}

export async function calculerReconciliation(seuilJours: number) {
  const seuilDate = new Date(Date.now() - seuilJours * 24 * 60 * 60 * 1000);

  // ---------- Chargement des données ----------
  const [comptes, habilitations, roles, applications, users] = await Promise.all([
    prisma.compteApplicatif.findMany({
      include: {
        titulaire: { select: { id: true, name: true, email: true, actif: true } },
        application: { select: { id: true, code: true, nom: true } },
      },
    }),
    prisma.habilitation.findMany({
      where: { statut: "ACTIVE" },
      include: {
        beneficiaire: { select: { id: true, name: true, email: true, actif: true } },
      },
    }),
    prisma.role.findMany({ select: { id: true, code: true, nom: true } }),
    prisma.application.findMany({ select: { id: true, code: true, nom: true } }),
    prisma.user.findMany({ select: { id: true, name: true, email: true, actif: true } }),
  ]);

  const roleMap = new Map(roles.map((r) => [r.id, r]));
  const appMap = new Map(applications.map((a) => [a.id, a]));

  // ---------- Activité observée (journaux importés) ----------
  // Dernière activité par utilisateur (max dateActivite) et par compte applicatif.
  const [nbActivites, dernActUser, dernActCompte] = await Promise.all([
    prisma.activiteReferentiel.count(),
    prisma.activiteReferentiel.groupBy({
      by: ['utilisateurId'],
      where: { utilisateurId: { not: null } },
      _max: { dateActivite: true },
    }),
    prisma.activiteReferentiel.groupBy({
      by: ['compteId'],
      where: { compteId: { not: null } },
      _max: { dateActivite: true },
    }),
  ]);
  const usageDisponible = nbActivites > 0;
  const lastActByUser = new Map<number, Date>();
  for (const a of dernActUser) {
    if (a.utilisateurId != null && a._max.dateActivite) lastActByUser.set(a.utilisateurId, a._max.dateActivite);
  }
  const lastActByCompte = new Map<number, Date>();
  for (const a of dernActCompte) {
    if (a.compteId != null && a._max.dateActivite) lastActByCompte.set(a.compteId, a._max.dateActivite);
  }

  // ---------- État des attributions réelles (exports d'appartenance importés) ----------
  const attributions = await prisma.attributionReelle.findMany();
  const attributionsDisponibles = attributions.length > 0;
  const norm = (s: string | null | undefined) => (s ?? '').toString().trim().toLowerCase();

  // Utilisateurs couverts par au moins un import d'attributions (pour éviter les faux DROIT_FANTOME).
  const usersAvecAttrib = new Set<number>();
  for (const a of attributions) if (a.utilisateurId != null) usersAvecAttrib.add(a.utilisateurId);

  // Index des attributions réelles rapprochées à un utilisateur (par rôle / profil / application).
  const attribByUserRole = new Set<string>();     // `userId|roleId`
  const attribByUserProfil = new Set<string>();   // `userId|roleCodeOuNom`
  const attribByUserApp = new Set<string>();      // `userId|application`
  for (const a of attributions) {
    if (a.utilisateurId == null) continue;
    if (a.roleId != null) attribByUserRole.add(`${a.utilisateurId}|${a.roleId}`);
    if (a.roleCode) attribByUserProfil.add(`${a.utilisateurId}|${norm(a.roleCode)}`);
    if (a.roleNom) attribByUserProfil.add(`${a.utilisateurId}|${norm(a.roleNom)}`);
    if (a.application) attribByUserApp.add(`${a.utilisateurId}|${norm(a.application)}`);
  }

  // ---------- Indexation ----------
  // Clé de rapprochement : `userId|appId|roleId`
  // Pour les comptes : le « rôle » n'est pas directement sur le compte → on cherche les habilitations du même user+app pour chaque rôle.
  // Pour les habilitations : on compare avec l'existence d'un compte du même user sur la même application.

  // Index des habilitations actives par (userId, appId, roleId)
  const habIndex = new Map<string, typeof habilitations[number][]>();
  for (const h of habilitations) {
    if (!h.beneficiaireId || !h.applicationId) continue;
    const key = `${h.beneficiaireId}|${h.applicationId}|${h.roleId ?? ''}`;
    const arr = habIndex.get(key) ?? [];
    arr.push(h);
    habIndex.set(key, arr);
  }

  // Index des comptes actifs par (userId, appId)
  const compteIndex = new Map<string, typeof comptes[number][]>();
  for (const c of comptes) {
    if (!c.titulaireId || !c.applicationId) continue;
    const key = `${c.titulaireId}|${c.applicationId}`;
    const arr = compteIndex.get(key) ?? [];
    arr.push(c);
    compteIndex.set(key, arr);
  }

  // Index des habilitations actives par utilisateur (rôle / profil / application) pour le rapprochement avec les attributions réelles.
  const habByUserRole = new Set<string>();    // `userId|roleId`
  const habByUserProfil = new Set<string>();  // `userId|profil`
  const habByUserApp = new Set<string>();     // `userId|applicationLibelle`
  for (const h of habilitations) {
    if (!h.beneficiaireId) continue;
    if (h.roleId != null) habByUserRole.add(`${h.beneficiaireId}|${h.roleId}`);
    if (h.profil) habByUserProfil.add(`${h.beneficiaireId}|${norm(h.profil)}`);
    if (h.applicationLibelle) habByUserApp.add(`${h.beneficiaireId}|${norm(h.applicationLibelle)}`);
  }

  const ecarts: Ecart[] = [];

  // ---------- 1. Comptes sans habilitation correspondante ----------
  for (const c of comptes) {
    if (c.statut !== 'ACTIF') continue;

    // Titulaire invalide ? (pas de titulaire ou inactif)
    if (!c.titulaireId || !c.titulaire) {
      ecarts.push({
        type: 'TITULAIRE_INVALIDE',
        utilisateur: null,
        utilisateurNom: null,
        utilisateurActif: null,
        application: c.application?.nom ?? null,
        applicationCode: c.application?.code ?? null,
        role: null,
        roleCode: null,
        compteId: c.id,
        compteIdentifiant: c.identifiant,
        habilitationId: null,
        privilege: c.aPrivilege,
        detail: `Compte « ${c.identifiant} » sans titulaire rattaché`,
      });
      continue;
    }
    if (!c.titulaire.actif) {
      ecarts.push({
        type: 'TITULAIRE_INVALIDE',
        utilisateur: c.titulaire.email,
        utilisateurNom: c.titulaire.name,
        utilisateurActif: false,
        application: c.application?.nom ?? null,
        applicationCode: c.application?.code ?? null,
        role: null,
        roleCode: null,
        compteId: c.id,
        compteIdentifiant: c.identifiant,
        habilitationId: null,
        privilege: c.aPrivilege,
        detail: `Titulaire « ${c.titulaire.name ?? c.titulaire.email} » inactif — compte toujours actif`,
      });
      continue;
    }

    if (!c.applicationId) continue;

    // Cherche au moins une habilitation active pour (user, app, *)
    const userAppKey = `${c.titulaireId}|${c.applicationId}`;
    // Chercher toute clé hab commençant par userAppKey
    let found = false;
    for (const [k, v] of habIndex.entries()) {
      if (k.startsWith(userAppKey + '|') && v.length > 0) {
        found = true;
        break;
      }
    }
    if (!found) {
      ecarts.push({
        type: 'COMPTE_SANS_HABILITATION',
        utilisateur: c.titulaire.email,
        utilisateurNom: c.titulaire.name,
        utilisateurActif: c.titulaire.actif,
        application: c.application?.nom ?? null,
        applicationCode: c.application?.code ?? null,
        role: null,
        roleCode: null,
        compteId: c.id,
        compteIdentifiant: c.identifiant,
        habilitationId: null,
        privilege: c.aPrivilege,
        detail: `Compte « ${c.identifiant} » actif sans habilitation correspondante`,
      });
    }

    // Écart de privilège
    if (c.aPrivilege) {
      let habPriv = false;
      for (const [k, v] of habIndex.entries()) {
        if (k.startsWith(userAppKey + '|')) {
          for (const h of v) {
            if (h.niveauPrivilege === 'PRIVILEGIE' || h.niveauPrivilege === 'ELEVE' || h.niveauPrivilege === 'ADMINISTRATEUR') {
              habPriv = true;
              break;
            }
          }
          if (habPriv) break;
        }
      }
      if (!habPriv && found) {
        ecarts.push({
          type: 'ECART_PRIVILEGE',
          utilisateur: c.titulaire.email,
          utilisateurNom: c.titulaire.name,
          utilisateurActif: c.titulaire.actif,
          application: c.application?.nom ?? null,
          applicationCode: c.application?.code ?? null,
          role: null,
          roleCode: null,
          compteId: c.id,
          compteIdentifiant: c.identifiant,
          habilitationId: null,
          privilege: true,
          detail: `Compte à privilège « ${c.identifiant} » sans habilitation de niveau correspondant`,
        });
      }
    }
  }

  // ---------- 2. Habilitations sans compte ----------
  for (const h of habilitations) {
    if (!h.applicationId || !h.beneficiaireId) continue;
    const userAppKey = `${h.beneficiaireId}|${h.applicationId}`;
    const comptesCorrespondants = compteIndex.get(userAppKey) ?? [];
    const actifs = comptesCorrespondants.filter((c) => c.statut === 'ACTIF');
    if (actifs.length === 0) {
      const r = h.roleId ? roleMap.get(h.roleId) : null;
      ecarts.push({
        type: 'HABILITATION_SANS_COMPTE',
        utilisateur: h.beneficiaire?.email ?? null,
        utilisateurNom: h.beneficiaire?.name ?? null,
        utilisateurActif: h.beneficiaire?.actif ?? null,
        application: h.applicationLibelle,
        applicationCode: h.applicationId ? appMap.get(h.applicationId)?.code ?? null : null,
        role: r?.nom ?? h.profil,
        roleCode: r?.code ?? null,
        compteId: null,
        compteIdentifiant: null,
        habilitationId: h.id,
        privilege: h.niveauPrivilege !== 'STANDARD',
        detail: `Habilitation « ${h.profil} » active sans compte applicatif correspondant`,
      });
    }
  }

  // ---------- 3. Écarts fondés sur l'usage réel (journaux importés) ----------
  if (usageDisponible) {
    // 3a. Habilitations dormantes : droit actif sans activité récente du bénéficiaire
    for (const h of habilitations) {
      if (!h.beneficiaireId) continue;
      const last = lastActByUser.get(h.beneficiaireId) ?? null;
      if (!last || last < seuilDate) {
        const r = h.roleId ? roleMap.get(h.roleId) : null;
        ecarts.push({
          type: 'HABILITATION_DORMANTE',
          utilisateur: h.beneficiaire?.email ?? null,
          utilisateurNom: h.beneficiaire?.name ?? null,
          utilisateurActif: h.beneficiaire?.actif ?? null,
          application: h.applicationLibelle,
          applicationCode: h.applicationId ? appMap.get(h.applicationId)?.code ?? null : null,
          role: r?.nom ?? h.profil,
          roleCode: r?.code ?? null,
          compteId: null,
          compteIdentifiant: null,
          habilitationId: h.id,
          privilege: h.niveauPrivilege !== 'STANDARD',
          detail: last
            ? `Habilitation active — aucune activité depuis le ${last.toISOString().slice(0, 10)} (> ${seuilJours} j)`
            : `Habilitation active — aucune activité observée dans les journaux importés`,
          derniereActivite: last ? last.toISOString() : null,
        });
      }
    }

    // 3b. Comptes actifs non utilisés + 3c. activité sans habilitation
    for (const c of comptes) {
      if (c.statut !== 'ACTIF' || !c.titulaireId || !c.titulaire?.actif) continue;
      const last = lastActByCompte.get(c.id) ?? null;
      // 3b. compte non utilisé
      if (!last || last < seuilDate) {
        ecarts.push({
          type: 'COMPTE_NON_UTILISE',
          utilisateur: c.titulaire.email,
          utilisateurNom: c.titulaire.name,
          utilisateurActif: c.titulaire.actif,
          application: c.application?.nom ?? null,
          applicationCode: c.application?.code ?? null,
          role: null,
          roleCode: null,
          compteId: c.id,
          compteIdentifiant: c.identifiant,
          habilitationId: null,
          privilege: c.aPrivilege,
          detail: last
            ? `Compte actif « ${c.identifiant} » — aucune activité depuis le ${last.toISOString().slice(0, 10)} (> ${seuilJours} j)`
            : `Compte actif « ${c.identifiant} » — aucune activité observée dans les journaux importés`,
          derniereActivite: last ? last.toISOString() : null,
        });
      }
      // 3c. activité observée mais aucune habilitation active (usage non gouverné)
      if (last && c.applicationId) {
        const userAppKey = `${c.titulaireId}|${c.applicationId}`;
        let hasHab = false;
        for (const [k, v] of habIndex.entries()) {
          if (k.startsWith(userAppKey + '|') && v.length > 0) { hasHab = true; break; }
        }
        if (!hasHab) {
          ecarts.push({
            type: 'ACTIVITE_SANS_HABILITATION',
            utilisateur: c.titulaire.email,
            utilisateurNom: c.titulaire.name,
            utilisateurActif: c.titulaire.actif,
            application: c.application?.nom ?? null,
            applicationCode: c.application?.code ?? null,
            role: null,
            roleCode: null,
            compteId: c.id,
            compteIdentifiant: c.identifiant,
            habilitationId: null,
            privilege: c.aPrivilege,
            detail: `Activité observée (dernière le ${last.toISOString().slice(0, 10)}) sans habilitation active — accès non gouverné`,
            derniereActivite: last.toISOString(),
          });
        }
      }
    }
  }

  // ---------- 4. Écarts fondés sur l'état des attributions réelles ----------
  if (attributionsDisponibles) {
    // 4a & 4c. Attribution réelle sans habilitation déclarée (droit non déclaré / privilège non déclaré).
    for (const a of attributions) {
      const rCode = norm(a.roleCode);
      const rNom = norm(a.roleNom);
      const app = norm(a.application);
      let declaree = false;
      if (a.utilisateurId != null) {
        if (a.roleId != null && habByUserRole.has(`${a.utilisateurId}|${a.roleId}`)) declaree = true;
        if (!declaree && rCode && habByUserProfil.has(`${a.utilisateurId}|${rCode}`)) declaree = true;
        if (!declaree && rNom && habByUserProfil.has(`${a.utilisateurId}|${rNom}`)) declaree = true;
        if (!declaree && app && habByUserApp.has(`${a.utilisateurId}|${app}`)) declaree = true;
      }
      if (declaree) continue;

      const roleLibelle = a.roleNom || a.roleCode || null;
      const cible = a.utilisateurEmail || a.compteIdentifiant;
      if (a.privilegie) {
        ecarts.push({
          type: 'PRIVILEGE_NON_DECLARE',
          utilisateur: a.utilisateurEmail ?? null,
          utilisateurNom: null,
          utilisateurActif: null,
          application: a.application ?? null,
          applicationCode: null,
          role: roleLibelle,
          roleCode: a.roleCode ?? null,
          compteId: a.compteId ?? null,
          compteIdentifiant: a.compteIdentifiant,
          habilitationId: null,
          privilege: true,
          detail: `Appartenance privilégiée réelle « ${roleLibelle ?? '—'} » (${a.source}) attribuée à « ${cible} » sans habilitation privilégiée déclarée`,
          source: a.source,
        });
      } else {
        ecarts.push({
          type: 'DROIT_NON_DECLARE',
          utilisateur: a.utilisateurEmail ?? null,
          utilisateurNom: null,
          utilisateurActif: null,
          application: a.application ?? null,
          applicationCode: null,
          role: roleLibelle,
          roleCode: a.roleCode ?? null,
          compteId: a.compteId ?? null,
          compteIdentifiant: a.compteIdentifiant,
          habilitationId: null,
          privilege: false,
          detail: `Rôle/groupe réel « ${roleLibelle ?? '—'} » (${a.source}) attribué à « ${cible} » sans habilitation déclarée côté DSI`,
          source: a.source,
        });
      }
    }

    // 4b. Habilitation déclarée sans attribution réelle correspondante (droit fantôme),
    //     uniquement pour les utilisateurs couverts par un import d'attributions.
    for (const h of habilitations) {
      if (!h.beneficiaireId || !usersAvecAttrib.has(h.beneficiaireId)) continue;
      let reelle = false;
      if (h.roleId != null && attribByUserRole.has(`${h.beneficiaireId}|${h.roleId}`)) reelle = true;
      if (!reelle && h.profil && attribByUserProfil.has(`${h.beneficiaireId}|${norm(h.profil)}`)) reelle = true;
      if (!reelle && h.applicationLibelle && attribByUserApp.has(`${h.beneficiaireId}|${norm(h.applicationLibelle)}`)) reelle = true;
      if (reelle) continue;

      const r = h.roleId ? roleMap.get(h.roleId) : null;
      ecarts.push({
        type: 'DROIT_FANTOME',
        utilisateur: h.beneficiaire?.email ?? null,
        utilisateurNom: h.beneficiaire?.name ?? null,
        utilisateurActif: h.beneficiaire?.actif ?? null,
        application: h.applicationLibelle,
        applicationCode: h.applicationId ? appMap.get(h.applicationId)?.code ?? null : null,
        role: r?.nom ?? h.profil,
        roleCode: r?.code ?? null,
        compteId: null,
        compteIdentifiant: null,
        habilitationId: h.id,
        privilege: h.niveauPrivilege !== 'STANDARD',
        detail: `Habilitation « ${h.profil} » déclarée mais absente de l'état réel du système (droit fantôme)`,
      });
    }
  }

  // ---------- Scoring du risque et priorisation (Point 3) ----------
  const BASE_SCORE: Record<Ecart['type'], number> = {
    PRIVILEGE_NON_DECLARE: 90,
    DROIT_NON_DECLARE: 60,
    ECART_PRIVILEGE: 55,
    TITULAIRE_INVALIDE: 50,
    DROIT_FANTOME: 45,
    ACTIVITE_SANS_HABILITATION: 40,
    HABILITATION_DORMANTE: 35,
    COMPTE_SANS_HABILITATION: 30,
    COMPTE_NON_UTILISE: 30,
    HABILITATION_SANS_COMPTE: 25,
  };
  const criticiteFromScore = (s: number): Criticite =>
    s >= 75 ? 'CRITIQUE' : s >= 50 ? 'ELEVE' : s >= 30 ? 'MOYEN' : 'FAIBLE';
  // Résolution du bénéficiaire (pour la remédiation par exception ciblée) via l'e-mail.
  const emailToId = new Map<string, number>();
  for (const u of users) if (u.email) emailToId.set(u.email.toLowerCase(), u.id);
  for (const e of ecarts) {
    if (e.beneficiaireId == null && e.utilisateur) {
      const id = emailToId.get(e.utilisateur.toLowerCase());
      if (id != null) e.beneficiaireId = id;
    }
  }
  for (const e of ecarts) {
    let score = BASE_SCORE[e.type] ?? 30;
    if (e.privilege) score += 25;                       // compte/rôle à privilège
    if (e.utilisateurActif === false) score += 15;      // titulaire inactif = plus grave
    if (score > 100) score = 100;
    e.scoreRisque = score;
    e.criticite = criticiteFromScore(score);
  }
  // Tri par risque décroissant
  ecarts.sort((a, b) => (b.scoreRisque ?? 0) - (a.scoreRisque ?? 0));

  // ---------- Stats ----------
  const stats = {
    totalEcarts: ecarts.length,
    compteSansHab: ecarts.filter((e) => e.type === 'COMPTE_SANS_HABILITATION').length,
    habSansCompte: ecarts.filter((e) => e.type === 'HABILITATION_SANS_COMPTE').length,
    ecartPrivilege: ecarts.filter((e) => e.type === 'ECART_PRIVILEGE').length,
    titulaireInvalide: ecarts.filter((e) => e.type === 'TITULAIRE_INVALIDE').length,
    habilitationDormante: ecarts.filter((e) => e.type === 'HABILITATION_DORMANTE').length,
    compteNonUtilise: ecarts.filter((e) => e.type === 'COMPTE_NON_UTILISE').length,
    activiteSansHab: ecarts.filter((e) => e.type === 'ACTIVITE_SANS_HABILITATION').length,
    droitNonDeclare: ecarts.filter((e) => e.type === 'DROIT_NON_DECLARE').length,
    droitFantome: ecarts.filter((e) => e.type === 'DROIT_FANTOME').length,
    privilegeNonDeclare: ecarts.filter((e) => e.type === 'PRIVILEGE_NON_DECLARE').length,
    critiques: ecarts.filter((e) => e.criticite === 'CRITIQUE').length,
    eleves: ecarts.filter((e) => e.criticite === 'ELEVE').length,
    moyens: ecarts.filter((e) => e.criticite === 'MOYEN').length,
    faibles: ecarts.filter((e) => e.criticite === 'FAIBLE').length,
    comptesActifs: comptes.filter((c) => c.statut === 'ACTIF').length,
    habilitationsActives: habilitations.length,
    applicationsTotal: applications.length,
    usageDisponible,
    nbActivites,
    attributionsDisponibles,
    nbAttributions: attributions.length,
    seuilJours,
  };

  return { ecarts, stats };
}
