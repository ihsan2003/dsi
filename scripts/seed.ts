import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { CATEGORIES_PARAMETRAGE } from '../lib/parametrage'
import { importerOrganigramme, compterNoeuds } from '../lib/organigramme'
import { importerProvinces, PROVINCES } from '../lib/provinces'
import { importerDecoupage, REGIONS, MAPPING_PROVINCE_REGION } from '../lib/decoupage'
import { importerApplicationsSI } from '../lib/applications-si'
import { importerGlpi } from '../lib/glpi-referentiel'
import { importerAd } from '../lib/ad-referentiel'
import { importerNutanix } from '../lib/nutanix-referentiel'
import { importerSophos } from '../lib/sophos-referentiel'
import { importerSophosConnect } from '../lib/sophos-connect-referentiel'
import { backfillResponsabilites } from './backfill-responsabilites'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const hash = (pw: string) => bcrypt.hashSync(pw, 12)

  // ===== Helpers d'idempotence (clés naturelles / enregistrements sans clé) =====
  const permByCode = new Map<string, number>()
  const getPermId = async (code: string): Promise<number | null> => {
    if (permByCode.has(code)) return permByCode.get(code)!
    const p = await prisma.permission.findUnique({ where: { code }, select: { id: true } })
    if (p) { permByCode.set(code, p.id); return p.id }
    return null
  }
  const ensureRolePerm = async (roleId: number, code: string) => {
    const pid = await getPermId(code)
    if (!pid) return
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId, permissionId: pid } },
      update: {},
      create: { roleId, permissionId: pid },
    })
  }
  const ensureRessource = async (r: { applicationId: number; nom: string; type: string; environnement?: string; criticite?: string }) => {
    const ex = await prisma.ressource.findFirst({ where: { applicationId: r.applicationId, nom: r.nom } })
    if (!ex) await prisma.ressource.create({ data: r })
  }
  const ensureHabilitation = async (data: any) => {
    const ex = await prisma.habilitation.findFirst({ where: { beneficiaireId: data.beneficiaireId, applicationLibelle: data.applicationLibelle } })
    if (ex) return ex
    return prisma.habilitation.create({ data })
  }
  const ensureLigneRevue = async (campagneId: number, habilitationId: number | undefined, data: any) => {
    if (!habilitationId) return
    const ex = await prisma.ligneRevue.findFirst({ where: { campagneId, habilitationId } })
    if (!ex) await prisma.ligneRevue.create({ data: { campagneId, habilitationId, ...data } })
  }

  // Hidden test account (mandatory)
  await prisma.user.upsert({
    where: { email: 'abacus-e9c9a19a@example.com' },
    update: {},
    create: {
      email: 'abacus-e9c9a19a@example.com',
      password: hash('s4#noE05Hy'),
      name: 'Test Admin',
      role: 'ADMIN_SI',
      actif: true,
      structure: 'DSI',
      fonction: 'Administrateur',
    },
  })

  // Demo accounts
  const demandeur = await prisma.user.upsert({
    where: { email: 'demandeur@dsi.ma' },
    update: {},
    create: {
      email: 'demandeur@dsi.ma',
      password: hash('password123'),
      name: 'Ahmed Benali',
      role: 'DEMANDEUR',
      actif: true,
      structure: 'Direction Financi\u00e8re',
      fonction: 'Analyste financier',
    },
  })

  const responsable = await prisma.user.upsert({
    where: { email: 'responsable@dsi.ma' },
    update: {},
    create: {
      email: 'responsable@dsi.ma',
      password: hash('password123'),
      name: 'Fatima Zohra El Amrani',
      role: 'RESPONSABLE',
      actif: true,
      structure: 'Direction Financi\u00e8re',
      fonction: 'Directrice financi\u00e8re',
    },
  })

  const rssi = await prisma.user.upsert({
    where: { email: 'rssi@dsi.ma' },
    update: {},
    create: {
      email: 'rssi@dsi.ma',
      password: hash('password123'),
      name: 'Karim Tazi',
      role: 'RSSI',
      actif: true,
      structure: 'DSI / S\u00e9curit\u00e9',
      fonction: 'Responsable S\u00e9curit\u00e9 SI',
    },
  })

  const adminSI = await prisma.user.upsert({
    where: { email: 'admin@dsi.ma' },
    update: {},
    create: {
      email: 'admin@dsi.ma',
      password: hash('password123'),
      name: 'Youssef Idrissi',
      role: 'ADMIN_SI',
      actif: true,
      structure: 'DSI / Infrastructure',
      fonction: 'Administrateur syst\u00e8mes',
    },
  })

  // Create some extra demandeurs
  const demandeur2 = await prisma.user.upsert({
    where: { email: 'sara.moussaoui@dsi.ma' },
    update: {},
    create: {
      email: 'sara.moussaoui@dsi.ma',
      password: hash('password123'),
      name: 'Sara Moussaoui',
      role: 'DEMANDEUR',
      actif: true,
      structure: 'Direction RH',
      fonction: 'Charg\u00e9e de recrutement',
    },
  })

  // ===== Annuaire exhaustif des utilisateurs du système =====
  // Roster complet couvrant toutes les structures et les 4 profils.
  // Upsert uniquement : aucune donnée existante n'est supprimée.
  const annuaire: Array<{
    email: string; name: string; role: string; structure: string; fonction: string; actif?: boolean
  }> = [
    // --- Direction Générale ---
    { email: 'nabil.cherkaoui@dsi.ma', name: 'Nabil Cherkaoui', role: 'DEMANDEUR', structure: 'Direction Générale', fonction: 'Directeur Général' },
    { email: 'salma.bennani@dsi.ma', name: 'Salma Bennani', role: 'DEMANDEUR', structure: 'Direction Générale', fonction: 'Assistante de direction' },

    // --- DSI / Direction ---
    { email: 'omar.fassi@dsi.ma', name: 'Omar Fassi', role: 'RESPONSABLE', structure: 'DSI', fonction: 'Directeur des Systèmes d\'Information' },

    // --- DSI / Sécurité (SOC) ---
    { email: 'hicham.berrada@dsi.ma', name: 'Hicham Berrada', role: 'RSSI', structure: 'DSI / Sécurité', fonction: 'RSSI adjoint' },
    { email: 'imane.ouali@dsi.ma', name: 'Imane Ouali', role: 'DEMANDEUR', structure: 'DSI / Sécurité', fonction: 'Analyste SOC (Wazuh)' },
    { email: 'yassine.harit@dsi.ma', name: 'Yassine Harit', role: 'DEMANDEUR', structure: 'DSI / Sécurité', fonction: 'Analyste vulnérabilités (OpenVAS)' },
    { email: 'nadia.sabri@dsi.ma', name: 'Nadia Sabri', role: 'DEMANDEUR', structure: 'DSI / Sécurité', fonction: 'Ingénieure sécurité réseau (Suricata)' },

    // --- DSI / Infrastructure ---
    { email: 'rachid.alaoui@dsi.ma', name: 'Rachid Alaoui', role: 'RESPONSABLE', structure: 'DSI / Infrastructure', fonction: 'Responsable Infrastructure' },
    { email: 'khalid.mansouri@dsi.ma', name: 'Khalid Mansouri', role: 'ADMIN_SI', structure: 'DSI / Infrastructure', fonction: 'Administrateur virtualisation (Nutanix)' },
    { email: 'sanae.rifai@dsi.ma', name: 'Sanae Rifai', role: 'ADMIN_SI', structure: 'DSI / Infrastructure', fonction: 'Administratrice sauvegarde (Veeam)' },
    { email: 'mehdi.lahlou@dsi.ma', name: 'Mehdi Lahlou', role: 'ADMIN_SI', structure: 'DSI / Infrastructure', fonction: 'Administrateur Active Directory' },
    { email: 'zineb.chraibi@dsi.ma', name: 'Zineb Chraibi', role: 'DEMANDEUR', structure: 'DSI / Infrastructure', fonction: 'Ingénieure supervision (Zabbix)' },

    // --- DSI / Support & Exploitation ---
    { email: 'adil.naciri@dsi.ma', name: 'Adil Naciri', role: 'RESPONSABLE', structure: 'DSI / Support', fonction: 'Responsable Support & Exploitation' },
    { email: 'houda.belkadi@dsi.ma', name: 'Houda Belkadi', role: 'DEMANDEUR', structure: 'DSI / Support', fonction: 'Technicienne support (GLPI)' },
    { email: 'tarik.saidi@dsi.ma', name: 'Tarik Saidi', role: 'DEMANDEUR', structure: 'DSI / Support', fonction: 'Technicien de proximité' },

    // --- DSI / Études & Développement ---
    { email: 'amine.rochdi@dsi.ma', name: 'Amine Rochdi', role: 'RESPONSABLE', structure: 'DSI / Études & Développement', fonction: 'Responsable Développement' },
    { email: 'ghita.mekouar@dsi.ma', name: 'Ghita Mekouar', role: 'DEMANDEUR', structure: 'DSI / Études & Développement', fonction: 'Développeuse full-stack' },

    // --- Direction Financière ---
    { email: 'said.bouzid@dsi.ma', name: 'Said Bouzid', role: 'DEMANDEUR', structure: 'Direction Financière', fonction: 'Comptable' },
    { email: 'laila.hassani@dsi.ma', name: 'Laila Hassani', role: 'DEMANDEUR', structure: 'Direction Financière', fonction: 'Contrôleuse de gestion' },

    // --- Direction RH ---
    { email: 'mounir.tahiri@dsi.ma', name: 'Mounir Tahiri', role: 'RESPONSABLE', structure: 'Direction RH', fonction: 'Directeur des Ressources Humaines' },
    { email: 'wafae.jaidi@dsi.ma', name: 'Wafae Jaidi', role: 'DEMANDEUR', structure: 'Direction RH', fonction: 'Gestionnaire de paie' },

    // --- Direction Juridique ---
    { email: 'younes.kabbaj@dsi.ma', name: 'Younes Kabbaj', role: 'DEMANDEUR', structure: 'Direction Juridique', fonction: 'Juriste' },

    // --- Direction Commerciale ---
    { email: 'sofia.benjelloun@dsi.ma', name: 'Sofia Benjelloun', role: 'RESPONSABLE', structure: 'Direction Commerciale', fonction: 'Directrice Commerciale' },
    { email: 'reda.ghazi@dsi.ma', name: 'Reda Ghazi', role: 'DEMANDEUR', structure: 'Direction Commerciale', fonction: 'Chargé de clientèle' },

    // --- Direction des Achats ---
    { email: 'kenza.amrani@dsi.ma', name: 'Kenza Amrani', role: 'DEMANDEUR', structure: 'Direction des Achats', fonction: 'Acheteuse' },

    // --- Audit Interne ---
    { email: 'brahim.oujdi@dsi.ma', name: 'Brahim Oujdi', role: 'DEMANDEUR', structure: 'Audit Interne', fonction: 'Auditeur interne' },

    // --- Compte inactif (exemple de départ traité) ---
    { email: 'fadwa.zerhouni@dsi.ma', name: 'Fadwa Zerhouni', role: 'DEMANDEUR', structure: 'Direction RH', fonction: 'Ex-collaboratrice', actif: false },
  ]

  for (const u of annuaire) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        password: hash('password123'),
        name: u.name,
        role: u.role,
        actif: u.actif ?? true,
        structure: u.structure,
        fonction: u.fonction,
      },
    })
  }

  // ===== Registre des comptes applicatifs (Lot 1 : Comptes & privilèges) =====
  // Comptes techniques distincts des identités : nominatifs, de service,
  // génériques et à privilèges. Upsert uniquement (aucune suppression).
  const uById = async (email: string) => (await prisma.user.findUnique({ where: { email }, select: { id: true } }))?.id ?? null
  const appByCode = async (code: string) => (await prisma.application.findUnique({ where: { code }, select: { id: true } }))?.id ?? null

  const comptes: Array<{
    identifiant: string; libelle?: string; type: string; annuaire: string;
    titulaireEmail?: string; appCode?: string; systeme?: string; aPrivilege?: boolean; statut?: string;
  }> = [
    // --- Comptes nominatifs (liés à une identité) ---
    { identifiant: 'y.idrissi', libelle: 'Youssef Idrissi', type: 'NOMINATIF', annuaire: 'AD', titulaireEmail: 'admin@dsi.ma', systeme: 'Active Directory' },
    { identifiant: 'k.tazi', libelle: 'Karim Tazi', type: 'NOMINATIF', annuaire: 'AD', titulaireEmail: 'rssi@dsi.ma', systeme: 'Active Directory' },
    { identifiant: 'a.benali', libelle: 'Ahmed Benali', type: 'NOMINATIF', annuaire: 'AD', titulaireEmail: 'demandeur@dsi.ma', systeme: 'Active Directory' },
    { identifiant: 'm.lahlou', libelle: 'Mehdi Lahlou', type: 'NOMINATIF', annuaire: 'AD', titulaireEmail: 'mehdi.lahlou@dsi.ma', systeme: 'Active Directory' },

    // --- Comptes à privilèges (administration) ---
    { identifiant: 'adm-y.idrissi', libelle: 'Admin systèmes (Youssef Idrissi)', type: 'ADMINISTRATION', annuaire: 'AD', titulaireEmail: 'admin@dsi.ma', systeme: 'Active Directory', aPrivilege: true },
    { identifiant: 'adm-m.lahlou', libelle: 'Admin AD (Mehdi Lahlou)', type: 'ADMINISTRATION', annuaire: 'AD', titulaireEmail: 'mehdi.lahlou@dsi.ma', systeme: 'Active Directory', aPrivilege: true },
    { identifiant: 'root-nutanix', libelle: 'Compte admin Nutanix Prism', type: 'ADMINISTRATION', annuaire: 'LOCAL', titulaireEmail: 'khalid.mansouri@dsi.ma', systeme: 'Nutanix', aPrivilege: true },
    { identifiant: 'admin-veeam', libelle: 'Console d\'administration Veeam', type: 'ADMINISTRATION', annuaire: 'LOCAL', titulaireEmail: 'sanae.rifai@dsi.ma', systeme: 'Veeam', aPrivilege: true },

    // --- Comptes de service (non nominatifs) ---
    { identifiant: 'svc-backup', libelle: 'Service de sauvegarde Veeam', type: 'SERVICE', annuaire: 'AD', systeme: 'Veeam', aPrivilege: true },
    { identifiant: 'svc-wazuh', libelle: 'Collecteur d\'événements Wazuh', type: 'SERVICE', annuaire: 'LOCAL', systeme: 'Wazuh', aPrivilege: false },
    { identifiant: 'svc-glpi-sync', libelle: 'Synchronisation annuaire GLPI', type: 'SERVICE', annuaire: 'LDAP', appCode: 'GLPI', systeme: 'GLPI', aPrivilege: false },
    { identifiant: 'svc-zabbix', libelle: 'Sondes de supervision Zabbix', type: 'SERVICE', annuaire: 'LOCAL', systeme: 'Zabbix', aPrivilege: false },

    // --- Comptes génériques / partagés (à surveiller) ---
    { identifiant: 'support-n1', libelle: 'Compte partagé Support N1', type: 'GENERIQUE', annuaire: 'AD', systeme: 'GLPI', appCode: 'GLPI', aPrivilege: false },
    { identifiant: 'formation', libelle: 'Compte de formation (salle)', type: 'GENERIQUE', annuaire: 'AD', systeme: 'Active Directory', aPrivilege: false, statut: 'SUSPENDU' },

    // --- Compte désactivé (exemple de départ) ---
    { identifiant: 'f.zerhouni', libelle: 'Fadwa Zerhouni (ex-collaboratrice)', type: 'NOMINATIF', annuaire: 'AD', titulaireEmail: 'fadwa.zerhouni@dsi.ma', systeme: 'Active Directory', aPrivilege: false, statut: 'DESACTIVE' },
  ]

  for (const c of comptes) {
    const titulaireId = c.titulaireEmail ? await uById(c.titulaireEmail) : null
    const applicationId = c.appCode ? await appByCode(c.appCode) : null
    await prisma.compteApplicatif.upsert({
      where: { identifiant: c.identifiant },
      update: {},
      create: {
        identifiant: c.identifiant,
        libelle: c.libelle,
        type: c.type,
        annuaire: c.annuaire,
        titulaireId,
        applicationId,
        systeme: c.systeme,
        aPrivilege: c.aPrivilege ?? false,
        statut: c.statut ?? 'ACTIF',
        dateDesactivation: (c.statut === 'DESACTIVE') ? new Date('2026-06-30') : null,
      },
    })
  }
  console.log(`Comptes applicatifs : ${comptes.length} comptes assurés (upsert).`)

  // ===== Organisation : entité + unités organisationnelles (Lot 2) =====
  // Structure hiérarchique. Upsert uniquement (aucune suppression).
  const entite = await prisma.entite.upsert({
    where: { code: 'ORG' },
    update: {},
    create: { code: 'ORG', nom: 'Organisation', description: 'Entité juridique principale', type: 'ENTITE' },
  })

  // La table des unités organisationnelles est peuplée UNIQUEMENT à partir de
  // l'organigramme officiel (lib/organigramme.ts), des provinces (lib/provinces.ts)
  // et du découpage régional (lib/decoupage.ts). Aucune direction de démonstration
  // n'est créée : seules figurent les unités de l'organigramme officiel.
  console.log(`Organisation : 1 entité assurée (upsert).`)
  console.log(`Annuaire : ${annuaire.length} utilisateurs assurés (upsert).`)

  // ===== Démonstration : workflow de demandes (créé une seule fois) =====
  if ((await prisma.demandeHabilitation.count()) === 0) {
    // 1. Standard - déjà attribuée
    const d1 = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: demandeur.id,
        nomComplet: 'Ahmed Benali',
        fonction: 'Analyste financier',
        structure: 'Direction Financière',
        responsableId: responsable.id,
        application: 'SAP Finance',
        profilDemande: 'Consultation',
        niveauPrivilege: 'STANDARD',
        justification: "Besoin d'accès aux rapports financiers pour l'analyse budgétaire trimestrielle.",
        dureeValidite: 'PERMANENTE',
        statut: 'ATTRIBUEE',
        commentaireRH: 'Validé. Accès nécessaire pour ses fonctions.',
        commentaireAdmin: 'Droits attribués le 15/08.',
        dateValidationRH: new Date('2026-08-10'),
        dateAttribution: new Date('2026-08-15'),
      },
    })
    // 2. Standard - en attente responsable
    const d2 = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: demandeur.id,
        nomComplet: 'Ahmed Benali',
        fonction: 'Analyste financier',
        structure: 'Direction Financière',
        responsableId: responsable.id,
        application: 'Microsoft Teams',
        profilDemande: 'Utilisateur standard',
        niveauPrivilege: 'STANDARD',
        justification: "Besoin d'accès à Teams pour la collaboration avec l'équipe.",
        dureeValidite: 'PERMANENTE',
        statut: 'EN_ATTENTE_RESPONSABLE',
      },
    })
    // 3. Sensible - en attente RSSI (RH validé)
    const d3 = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: demandeur2.id,
        nomComplet: 'Sara Moussaoui',
        fonction: 'Chargée de recrutement',
        structure: 'Direction RH',
        responsableId: responsable.id,
        application: 'Active Directory',
        profilDemande: 'Gestion des comptes RH',
        niveauPrivilege: 'SENSIBLE',
        justification: 'Nécessité de gérer les comptes utilisateurs du périmètre RH pour les intégrations et départs.',
        dureeValidite: 'TEMPORAIRE',
        dateFinValidite: new Date('2027-03-31'),
        statut: 'EN_ATTENTE_RSSI',
        commentaireRH: 'Validé. Accès justifié dans le cadre du projet intégration.',
        dateValidationRH: new Date('2026-09-01'),
      },
    })
    // 4. Privilégié - en attente Admin SI
    const d4 = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: demandeur.id,
        nomComplet: 'Ahmed Benali',
        fonction: 'Analyste financier',
        structure: 'Direction Financière',
        responsableId: responsable.id,
        application: 'Serveur Base de Données Oracle',
        profilDemande: 'DBA en lecture',
        niveauPrivilege: 'PRIVILEGIE',
        justification: "Audit des performances de la base de données financière dans le cadre du projet d'optimisation.",
        dureeValidite: 'TEMPORAIRE',
        dateFinValidite: new Date('2026-12-31'),
        statut: 'EN_ATTENTE_ADMIN',
        commentaireRH: 'Validé avec réserve. Accès limité en lecture.',
        commentaireRSSI: 'Approuvé. Vérifier la restriction lecture seule.',
        dateValidationRH: new Date('2026-08-20'),
        dateValidationRSSI: new Date('2026-08-25'),
      },
    })
    // 5. Rejetée
    const d5 = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: demandeur2.id,
        nomComplet: 'Sara Moussaoui',
        fonction: 'Chargée de recrutement',
        structure: 'Direction RH',
        responsableId: responsable.id,
        application: 'Firewall Palo Alto',
        profilDemande: 'Administrateur',
        niveauPrivilege: 'PRIVILEGIE',
        justification: 'Besoin de configurer des règles firewall pour le projet VPN.',
        dureeValidite: 'PERMANENTE',
        statut: 'REJETEE',
        commentaireRH: "Rejeté. Ce type d'accès n'est pas compatible avec la fonction de la demandeuse.",
        dateValidationRH: new Date('2026-07-15'),
      },
    })

    // ===== TRAÇABILITÉ : APPROBATIONS =====
    const approbations = [
      { demandeId: d1.id, niveau: 'RESPONSABLE', decision: 'APPROUVEE', approbateurId: String(responsable.id), approbateurNom: 'Fatima Zohra El Amrani', role: 'RESPONSABLE', commentaire: 'Validé. Accès nécessaire pour ses fonctions.', createdAt: new Date('2026-08-10') },
      { demandeId: d1.id, niveau: 'ADMIN_SI', decision: 'ATTRIBUEE', approbateurId: String(adminSI.id), approbateurNom: 'Youssef Idrissi', role: 'ADMIN_SI', commentaire: 'Droits attribués le 15/08.', createdAt: new Date('2026-08-15') },
      { demandeId: d3.id, niveau: 'RESPONSABLE', decision: 'APPROUVEE', approbateurId: String(responsable.id), approbateurNom: 'Fatima Zohra El Amrani', role: 'RESPONSABLE', commentaire: 'Validé. Accès justifié dans le cadre du projet intégration.', createdAt: new Date('2026-09-01') },
      { demandeId: d4.id, niveau: 'RESPONSABLE', decision: 'APPROUVEE', approbateurId: String(responsable.id), approbateurNom: 'Fatima Zohra El Amrani', role: 'RESPONSABLE', commentaire: 'Validé avec réserve. Accès limité en lecture.', createdAt: new Date('2026-08-20') },
      { demandeId: d4.id, niveau: 'RSSI', decision: 'APPROUVEE', approbateurId: String(rssi.id), approbateurNom: 'Karim Tazi', role: 'RSSI', commentaire: 'Approuvé. Vérifier la restriction lecture seule.', createdAt: new Date('2026-08-25') },
      { demandeId: d5.id, niveau: 'RESPONSABLE', decision: 'REJETEE', approbateurId: String(responsable.id), approbateurNom: 'Fatima Zohra El Amrani', role: 'RESPONSABLE', commentaire: "Rejeté. Ce type d'accès n'est pas compatible avec la fonction de la demandeuse.", createdAt: new Date('2026-07-15') },
    ]
    for (const a of approbations) {
      await prisma.approbation.create({ data: a })
    }

    // ===== JOURNAL D'AUDIT =====
    await prisma.journalAudit.create({ data: { userId: demandeur.id, action: 'CREATION_DEMANDE', details: 'Demande créée pour SAP Finance (STANDARD)', cible: String(d1.id) } })
    await prisma.journalAudit.create({ data: { userId: responsable.id, action: 'VALIDATION_RESPONSABLE', details: 'Validation demande SAP Finance', cible: String(d1.id) } })
    await prisma.journalAudit.create({ data: { userId: adminSI.id, action: 'ATTRIBUTION_ADMIN', details: 'Droits SAP Finance attribués à Ahmed Benali', cible: String(d1.id) } })
    console.log(`Traçabilité : ${approbations.length} approbations et journaux d'audit assurés.`)
  }

  // ===== Revue des droits (démo, créé une seule fois) =====
  if ((await prisma.revueDroits.count()) === 0) {
    await prisma.revueDroits.create({
      data: {
        titre: 'Revue Q2 2026', type: 'TRIMESTRIELLE', statut: 'TERMINEE',
        dateDebut: new Date('2026-04-01'), dateFin: new Date('2026-06-30'),
        observations: '12 comptes revus, 2 accès révoqués pour inactivité.',
      },
    })
    await prisma.revueDroits.create({
      data: {
        titre: 'Revue Q3 2026', type: 'TRIMESTRIELLE', statut: 'EN_COURS',
        dateDebut: new Date('2026-07-01'),
        observations: 'Campagne en cours. 8 comptes à revoir.',
      },
    })
  }

  // ===== RÉFÉRENTIEL SI : Applications =====
  const appAD = await prisma.application.upsert({
    where: { code: 'AD' },
    update: {},
    create: {
      code: 'AD', nom: 'Active Directory', description: 'Annuaire central et gestion des identités',
      proprietaireId: adminSI.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appERP = await prisma.application.upsert({
    where: { code: 'ERP-FIN' },
    update: {},
    create: {
      code: 'ERP-FIN', nom: 'ERP Finance', description: 'Progiciel de gestion financière et comptable',
      proprietaireId: responsable.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appMsg = await prisma.application.upsert({
    where: { code: 'MSG' },
    update: {},
    create: {
      code: 'MSG', nom: 'Messagerie', description: 'Messagerie et collaboration',
      proprietaireId: adminSI.id, criticite: 'MOYENNE', statut: 'ACTIF',
    },
  })
  const appVPN = await prisma.application.upsert({
    where: { code: 'VPN' },
    update: {},
    create: {
      code: 'VPN', nom: 'Accès VPN', description: 'Accès distant sécurisé au SI',
      proprietaireId: rssi.id, criticite: 'ELEVEE', statut: 'ACTIF',
    },
  })
  const appRH = await prisma.application.upsert({
    where: { code: 'RH' },
    update: {},
    create: {
      code: 'RH', nom: 'Base RH', description: 'Système d\'information des ressources humaines',
      proprietaireId: responsable.id, criticite: 'ELEVEE', statut: 'ACTIF',
    },
  })

  // Ressources (échantillon)
  const ressourcesData = [
    { applicationId: appAD.id, nom: 'OU Utilisateurs', type: 'GROUPE', environnement: 'PROD', criticite: 'ELEVEE' },
    { applicationId: appAD.id, nom: 'Comptes à privilèges', type: 'GROUPE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appERP.id, nom: 'Module Comptabilité', type: 'MODULE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appERP.id, nom: 'Module Paiements', type: 'MODULE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appRH.id, nom: 'Dossiers agents', type: 'MODULE', environnement: 'PROD', criticite: 'ELEVEE' },
  ]
  for (const r of ressourcesData) {
    await ensureRessource(r)
  }

  // ===== PERMISSIONS =====
  const permsData = [
    { code: 'READ', nom: 'Consultation', action: 'LIRE' },
    { code: 'WRITE', nom: 'Modification', action: 'ECRIRE' },
    { code: 'VALIDATE', nom: 'Validation', action: 'VALIDER' },
    { code: 'PAY', nom: 'Exécution paiement', action: 'PAYER' },
    { code: 'ADMIN', nom: 'Administration', action: 'ADMINISTRER' },
  ]
  for (const p of permsData) {
    await prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p })
  }

  // ===== RÔLES (RBAC) =====
  const roleConsultRH = await prisma.role.upsert({
    where: { code: 'CONSULT-RH' },
    update: {},
    create: { code: 'CONSULT-RH', nom: 'Consultation RH', description: 'Lecture des dossiers RH', privilegie: false, actif: true },
  })
  const roleAdminSys = await prisma.role.upsert({
    where: { code: 'ADMIN-SYS' },
    update: {},
    create: { code: 'ADMIN-SYS', nom: 'Administrateur Système', description: 'Administration des serveurs et annuaire', privilegie: true, actif: true },
  })
  const roleGestionPaie = await prisma.role.upsert({
    where: { code: 'GEST-PAIE' },
    update: {},
    create: { code: 'GEST-PAIE', nom: 'Gestion de la Paie', description: 'Saisie et préparation de la paie', privilegie: false, actif: true },
  })
  const roleValidPaiement = await prisma.role.upsert({
    where: { code: 'VALID-PAY' },
    update: {},
    create: { code: 'VALID-PAY', nom: 'Validation des Paiements', description: 'Validation et exécution des paiements', privilegie: true, actif: true },
  })

  await ensureRolePerm(roleConsultRH.id, 'READ')
  await ensureRolePerm(roleAdminSys.id, 'ADMIN')
  await ensureRolePerm(roleAdminSys.id, 'WRITE')
  await ensureRolePerm(roleGestionPaie.id, 'WRITE')
  await ensureRolePerm(roleValidPaiement.id, 'VALIDATE')
  await ensureRolePerm(roleValidPaiement.id, 'PAY')

  // ===== RÈGLES DE SÉPARATION DES TÂCHES (SoD) =====
  const sodData = [
    { code: 'SOD-001', libelle: 'Gestion de la paie vs Validation des paiements', description: 'Une même personne ne peut ni préparer ni valider les paiements.', niveauRisque: 'ELEVE', traitement: 'BLOCAGE', roleA: 'GEST-PAIE', roleB: 'VALID-PAY', actif: true },
    { code: 'SOD-002', libelle: 'Administration système vs Validation des paiements', description: 'Cumul administration technique et validation financière interdit.', niveauRisque: 'ELEVE', traitement: 'BLOCAGE', roleA: 'ADMIN-SYS', roleB: 'VALID-PAY', actif: true },
    { code: 'SOD-003', libelle: 'Consultation RH vs Administration système', description: 'Cumul soumis à contrôle via exception motivée.', niveauRisque: 'MODERE', traitement: 'EXCEPTION', roleA: 'CONSULT-RH', roleB: 'ADMIN-SYS', actif: true },
  ]
  for (const s of sodData) {
    await prisma.regleSoD.upsert({ where: { code: s.code }, update: {}, create: s })
  }

  // ===== HABILITATIONS ACTIVES =====
  const demandeSAP = await prisma.demandeHabilitation.findFirst({ where: { application: 'SAP Finance', demandeurId: demandeur.id }, select: { id: true } })
  await ensureHabilitation({
    beneficiaireId: demandeur.id, demandeId: demandeSAP?.id ?? null, applicationId: appERP.id,
    applicationLibelle: 'ERP Finance', profil: 'Consultation', niveauPrivilege: 'STANDARD',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-08-15'),
    statut: 'ACTIVE',
  })
  await ensureHabilitation({
    beneficiaireId: rssi.id, applicationId: appVPN.id,
    applicationLibelle: 'Accès VPN', profil: 'Utilisateur VPN', niveauPrivilege: 'SENSIBLE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-06-01'),
    statut: 'ACTIVE',
  })
  await ensureHabilitation({
    beneficiaireId: adminSI.id, applicationId: appAD.id,
    applicationLibelle: 'Active Directory', profil: 'Administrateur Système', niveauPrivilege: 'PRIVILEGIE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-05-10'),
    statut: 'ACTIVE',
  })
  // ===== HABILITATION RÉVOQUÉE (démo traçabilité) =====
  const habRevoquee = await ensureHabilitation({
    beneficiaireId: demandeur2.id, applicationId: appAD.id,
    applicationLibelle: 'Active Directory', profil: 'Gestion des comptes RH', niveauPrivilege: 'SENSIBLE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi',
    dateDebut: new Date('2026-04-01'), dateRevocation: new Date('2026-07-20'),
    motifRevocation: 'Fin de mission projet intégration RH.', statut: 'REVOQUEE',
  })
  const revocationExistante = await prisma.revocation.findFirst({ where: { habilitationId: habRevoquee.id, type: 'REVOCATION' } })
  if (!revocationExistante) {
    await prisma.revocation.create({
      data: {
        habilitationId: habRevoquee.id, type: 'REVOCATION',
        motif: 'Fin de mission projet intégration RH.', applicationLibelle: 'Active Directory',
        beneficiaireNom: 'Sara Moussaoui', effectueePar: String(adminSI.id), effectueeParNom: 'Youssef Idrissi',
        createdAt: new Date('2026-07-20'),
      },
    })
  }

  // ===== EXCEPTION =====
  await prisma.exception.upsert({
    where: { numero: 'EXC-2026-001' },
    update: {},
    create: {
      numero: 'EXC-2026-001', beneficiaireId: demandeur2.id,
      motif: 'Cumul temporaire Consultation RH et Administration système durant projet de migration.',
      descriptionRisque: 'Accès élargi pouvant permettre la consultation de données RH sensibles.',
      controlesCompensatoires: 'Revue mensuelle des journaux, accès en lecture seule, durée limitée.',
      approuveePar: String(rssi.id), approuveeParNom: 'Karim Tazi',
      dateDebut: new Date('2026-08-01'), dateFin: new Date('2026-12-31'), statut: 'ACTIVE',
    },
  })

  // ===== CAMPAGNE DE CERTIFICATION =====
  let campagne = await prisma.campagneRevue.findFirst({ where: { titre: 'Campagne de certification des accès privilégiés – S2 2026' } })
  if (!campagne) {
    campagne = await prisma.campagneRevue.create({
      data: {
        titre: 'Campagne de certification des accès privilégiés – S2 2026', type: 'PERIODIQUE',
        perimetre: 'PRIVILEGIES', statut: 'EN_COURS', dateDebut: new Date('2026-09-01'), createdBy: String(rssi.id),
      },
    })
  }
  const habAD_admin = await prisma.habilitation.findFirst({ where: { beneficiaireId: adminSI.id, applicationLibelle: 'Active Directory' }, select: { id: true } })
  const habVPN_rssi = await prisma.habilitation.findFirst({ where: { beneficiaireId: rssi.id, applicationLibelle: 'Accès VPN' }, select: { id: true } })
  await ensureLigneRevue(campagne.id, habAD_admin?.id, { reviewerId: String(rssi.id), decision: 'EN_ATTENTE' })
  await ensureLigneRevue(campagne.id, habVPN_rssi?.id, { reviewerId: String(rssi.id), decision: 'CONFIRMER', commentaire: 'Accès justifié.', dateDecision: new Date('2026-09-03') })
  // ===================================================================
  // RÉFÉRENTIEL RÉEL — Socle technique et sécurité (stack cliente)
  // Systèmes : Wazuh, OpenVAS, Suricata, Zabbix, GLPI, Veeam, Nutanix
  // (Active Directory est déjà présent ci-dessus : appAD)
  // ===================================================================

  // ----- Applications / systèmes -----
  const appWazuh = await prisma.application.upsert({
    where: { code: 'WAZUH' },
    update: {},
    create: {
      code: 'WAZUH', nom: 'Wazuh (SIEM / XDR)', description: 'Plateforme SOC : collecte de logs, détection HIDS, corrélation et alerting sécurité',
      proprietaireId: rssi.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appOpenVAS = await prisma.application.upsert({
    where: { code: 'OPENVAS' },
    update: {},
    create: {
      code: 'OPENVAS', nom: 'OpenVAS (Scan de vulnérabilités)', description: 'Analyse et évaluation des vulnérabilités du parc',
      proprietaireId: rssi.id, criticite: 'ELEVEE', statut: 'ACTIF',
    },
  })
  const appSuricata = await prisma.application.upsert({
    where: { code: 'SURICATA' },
    update: {},
    create: {
      code: 'SURICATA', nom: 'Suricata (IDS / IPS)', description: 'Détection et prévention d\'intrusion réseau',
      proprietaireId: rssi.id, criticite: 'ELEVEE', statut: 'ACTIF',
    },
  })
  const appZabbix = await prisma.application.upsert({
    where: { code: 'ZABBIX' },
    update: {},
    create: {
      code: 'ZABBIX', nom: 'Zabbix (Supervision)', description: 'Supervision de la disponibilité et des performances du SI',
      proprietaireId: adminSI.id, criticite: 'MOYENNE', statut: 'ACTIF',
    },
  })
  const appGLPI = await prisma.application.upsert({
    where: { code: 'GLPI' },
    update: {},
    create: {
      code: 'GLPI', nom: 'GLPI (ITSM / Gestion de parc)', description: 'Gestion des actifs, tickets et parc informatique',
      proprietaireId: adminSI.id, criticite: 'MOYENNE', statut: 'ACTIF',
    },
  })
  const appVeeam = await prisma.application.upsert({
    where: { code: 'VEEAM' },
    update: {},
    create: {
      code: 'VEEAM', nom: 'Veeam (Sauvegarde / Restauration)', description: 'Sauvegarde, réplication et restauration des données et machines virtuelles',
      proprietaireId: adminSI.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appNutanix = await prisma.application.upsert({
    where: { code: 'NUTANIX' },
    update: {},
    create: {
      code: 'NUTANIX', nom: 'Nutanix (Infrastructure hyperconvergée)', description: 'Socle de virtualisation hyperconvergé (calcul, stockage, réseau) et console Prism',
      proprietaireId: adminSI.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appSophosFirewall = await prisma.application.upsert({
    where: { code: 'SOPHOS-FIREWALL' },
    update: {},
    create: {
      code: 'SOPHOS-FIREWALL', nom: 'Sophos Firewall (XG / XGS)', description: 'Pare-feu périmétrique / UTM : filtrage réseau, NAT, IPS, protection web et applicative, VPN',
      proprietaireId: rssi.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appSophosCentral = await prisma.application.upsert({
    where: { code: 'SOPHOS-CENTRAL' },
    update: {},
    create: {
      code: 'SOPHOS-CENTRAL', nom: 'Sophos Central (Console cloud de gestion)', description: 'Plateforme cloud de gestion centralisée des produits Sophos (firewall, endpoint, VPN) : administration, supervision et politiques de sécurité',
      proprietaireId: rssi.id, criticite: 'CRITIQUE', statut: 'ACTIF',
    },
  })
  const appSophosConnect = await prisma.application.upsert({
    where: { code: 'SOPHOS-CONNECT' },
    update: {},
    create: {
      code: 'SOPHOS-CONNECT', nom: 'Sophos Connect (Client VPN IPsec / SSL)', description: 'Client VPN d\'accès distant sécurisé (IPsec et SSL VPN) pour les utilisateurs nomades',
      proprietaireId: rssi.id, criticite: 'ELEVEE', statut: 'ACTIF',
    },
  })

  // ----- Ressources associées -----
  const ressourcesStack = [
    { applicationId: appWazuh.id, nom: 'Manager / Serveur Wazuh', type: 'SERVEUR', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appWazuh.id, nom: 'Tableaux de bord & règles de détection', type: 'MODULE', environnement: 'PROD', criticite: 'ELEVEE' },
    { applicationId: appOpenVAS.id, nom: 'Console de scan & tâches d\'analyse', type: 'MODULE', environnement: 'PROD', criticite: 'ELEVEE' },
    { applicationId: appSuricata.id, nom: 'Sondes IDS/IPS & jeux de règles', type: 'SERVEUR', environnement: 'PROD', criticite: 'ELEVEE' },
    { applicationId: appZabbix.id, nom: 'Serveur & interface de supervision', type: 'SERVEUR', environnement: 'PROD', criticite: 'MOYENNE' },
    { applicationId: appGLPI.id, nom: 'Base de gestion de parc & tickets', type: 'MODULE', environnement: 'PROD', criticite: 'MOYENNE' },
    { applicationId: appVeeam.id, nom: 'Jobs de sauvegarde', type: 'MODULE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appVeeam.id, nom: 'Répertoires de sauvegarde (repositories)', type: 'STOCKAGE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appNutanix.id, nom: 'Console Prism Central', type: 'CONSOLE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appNutanix.id, nom: 'Cluster de production', type: 'SERVEUR', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appSophosFirewall.id, nom: 'Pare-feu Sophos (appliance XG/XGS)', type: 'SERVEUR', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appSophosFirewall.id, nom: 'Règles firewall, NAT & politiques de sécurité', type: 'MODULE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appSophosCentral.id, nom: 'Console cloud Sophos Central', type: 'CONSOLE', environnement: 'PROD', criticite: 'CRITIQUE' },
    { applicationId: appSophosConnect.id, nom: 'Passerelles VPN IPsec / SSL', type: 'MODULE', environnement: 'PROD', criticite: 'ELEVEE' },
  ]
  for (const r of ressourcesStack) {
    await ensureRessource(r)
  }

  // ----- Permissions complémentaires -----
  const permsStack = [
    { code: 'SCAN', nom: 'Lancer un scan', action: 'SCANNER' },
    { code: 'RESTORE', nom: 'Restaurer des données', action: 'RESTAURER' },
    { code: 'CONFIG', nom: 'Configurer', action: 'CONFIGURER' },
  ]
  for (const p of permsStack) {
    await prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p })
  }

  // ----- Rôles métier sécurité / infrastructure -----
  const roleAnalysteSOC = await prisma.role.upsert({
    where: { code: 'ANALYSTE-SOC' },
    update: {},
    create: { code: 'ANALYSTE-SOC', nom: 'Analyste SOC', description: 'Surveillance et investigation des alertes (Wazuh, Suricata, OpenVAS) en lecture', privilegie: false, actif: true },
  })
  const roleAdminSec = await prisma.role.upsert({
    where: { code: 'ADMIN-SEC' },
    update: {},
    create: { code: 'ADMIN-SEC', nom: 'Administrateur Sécurité', description: 'Configuration des outils de sécurité (règles, sondes, scans)', privilegie: true, actif: true },
  })
  const roleAdminInfra = await prisma.role.upsert({
    where: { code: 'ADMIN-INFRA' },
    update: {},
    create: { code: 'ADMIN-INFRA', nom: 'Administrateur Infrastructure', description: 'Administration de la plateforme Nutanix et de la supervision Zabbix', privilegie: true, actif: true },
  })
  const roleOpSauvegarde = await prisma.role.upsert({
    where: { code: 'OP-SAUVEGARDE' },
    update: {},
    create: { code: 'OP-SAUVEGARDE', nom: 'Opérateur Sauvegarde', description: 'Exploitation des sauvegardes et restaurations Veeam', privilegie: true, actif: true },
  })
  const roleGestGLPI = await prisma.role.upsert({
    where: { code: 'GEST-GLPI' },
    update: {},
    create: { code: 'GEST-GLPI', nom: 'Gestionnaire GLPI', description: 'Gestion du parc, des actifs et des tickets', privilegie: false, actif: true },
  })
  const roleAuditeur = await prisma.role.upsert({
    where: { code: 'AUDITEUR-SSI' },
    update: {},
    create: { code: 'AUDITEUR-SSI', nom: 'Auditeur SSI', description: 'Consultation transversale en lecture seule à des fins d\'audit', privilegie: false, actif: true },
  })

  await ensureRolePerm(roleAnalysteSOC.id, 'READ')
  await ensureRolePerm(roleAdminSec.id, 'CONFIG')
  await ensureRolePerm(roleAdminSec.id, 'SCAN')
  await ensureRolePerm(roleAdminSec.id, 'ADMIN')
  await ensureRolePerm(roleAdminInfra.id, 'ADMIN')
  await ensureRolePerm(roleAdminInfra.id, 'CONFIG')
  await ensureRolePerm(roleOpSauvegarde.id, 'RESTORE')
  await ensureRolePerm(roleOpSauvegarde.id, 'WRITE')
  await ensureRolePerm(roleGestGLPI.id, 'WRITE')
  await ensureRolePerm(roleAuditeur.id, 'READ')

  // ----- Règles de séparation des tâches (SoD) propres à ce socle -----
  const sodStack = [
    { code: 'SOD-004', libelle: 'Administration Infrastructure vs Opérateur Sauvegarde', description: 'Un administrateur de l\'infrastructure ne peut pas cumuler la maîtrise des sauvegardes/restaurations : risque de destruction ou d\'exfiltration sans recours.', niveauRisque: 'ELEVE', traitement: 'BLOCAGE', roleA: 'ADMIN-INFRA', roleB: 'OP-SAUVEGARDE', actif: true },
    { code: 'SOD-005', libelle: 'Analyste SOC vs Administrateur Sécurité', description: 'La supervision (SOC) et la configuration des outils de sécurité doivent être séparées pour éviter qu\'une personne audite ses propres modifications.', niveauRisque: 'ELEVE', traitement: 'BLOCAGE', roleA: 'ANALYSTE-SOC', roleB: 'ADMIN-SEC', actif: true },
    { code: 'SOD-006', libelle: 'Auditeur SSI vs Administrateur Sécurité', description: 'L\'auditeur doit rester en lecture seule et ne peut détenir de droits d\'administration sécurité.', niveauRisque: 'MODERE', traitement: 'BLOCAGE', roleA: 'AUDITEUR-SSI', roleB: 'ADMIN-SEC', actif: true },
  ]
  for (const s of sodStack) {
    await prisma.regleSoD.upsert({ where: { code: s.code }, update: {}, create: s })
  }

  // ----- Habilitations actives d'exemple sur le socle -----
  const habNutanix = await ensureHabilitation({
    beneficiaireId: adminSI.id, applicationId: appNutanix.id,
    applicationLibelle: 'Nutanix (Infrastructure hyperconvergée)', profil: 'Administrateur Infrastructure', niveauPrivilege: 'PRIVILEGIE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-05-20'),
    statut: 'ACTIVE',
  })
  await ensureHabilitation({
    beneficiaireId: rssi.id, applicationId: appWazuh.id,
    applicationLibelle: 'Wazuh (SIEM / XDR)', profil: 'Analyste SOC', niveauPrivilege: 'SENSIBLE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-06-15'),
    statut: 'ACTIVE',
  })
  await ensureHabilitation({
    beneficiaireId: adminSI.id, applicationId: appVeeam.id,
    applicationLibelle: 'Veeam (Sauvegarde / Restauration)', profil: 'Opérateur Sauvegarde', niveauPrivilege: 'PRIVILEGIE',
    attribueePar: String(adminSI.id), attribueeParNom: 'Youssef Idrissi', dateDebut: new Date('2026-07-01'),
    statut: 'ACTIVE',
  })

  // ----- Ligne de revue supplémentaire (compte à privilèges Nutanix) -----
  await ensureLigneRevue(campagne.id, habNutanix.id, { reviewerId: String(rssi.id), decision: 'EN_ATTENTE' })

  // ===================================================================
  // CATALOGUE EXHAUSTIF — Permissions & Rôles (modèle RBAC complet)
  // Alimentation complète des actions et des rôles métier par domaine.
  // (Upsert uniquement : aucune donnée existante n'est supprimée.)
  // ===================================================================

  // ----- Catalogue complet des permissions (actions unitaires) -----
  const permissionCatalogue = [
    { code: 'READ', nom: 'Consultation', action: 'LIRE' },
    { code: 'WRITE', nom: 'Modification', action: 'ECRIRE' },
    { code: 'CREATE', nom: 'Création', action: 'CREER' },
    { code: 'DELETE', nom: 'Suppression', action: 'SUPPRIMER' },
    { code: 'VALIDATE', nom: 'Validation', action: 'VALIDER' },
    { code: 'APPROVE', nom: 'Approbation', action: 'APPROUVER' },
    { code: 'EXPORT', nom: 'Export de données', action: 'EXPORTER' },
    { code: 'IMPORT', nom: 'Import de données', action: 'IMPORTER' },
    { code: 'PAY', nom: 'Exécution paiement', action: 'PAYER' },
    { code: 'ADMIN', nom: 'Administration', action: 'ADMINISTRER' },
    { code: 'CONFIG', nom: 'Configuration', action: 'CONFIGURER' },
    { code: 'SCAN', nom: 'Lancer un scan', action: 'SCANNER' },
    { code: 'BACKUP', nom: 'Sauvegarde', action: 'SAUVEGARDER' },
    { code: 'RESTORE', nom: 'Restauration', action: 'RESTAURER' },
    { code: 'MONITOR', nom: 'Supervision', action: 'SUPERVISER' },
    { code: 'AUDIT', nom: 'Audit / Investigation', action: 'AUDITER' },
    { code: 'EXECUTE', nom: 'Exécution', action: 'EXECUTER' },
    { code: 'DEPLOY', nom: 'Déploiement', action: 'DEPLOYER' },
    { code: 'MANAGE_USERS', nom: 'Gestion des comptes', action: 'GERER_COMPTES' },
    { code: 'RESET_PWD', nom: 'Réinitialisation mot de passe', action: 'REINITIALISER_MDP' },
    { code: 'GRANT', nom: 'Attribution de droits', action: 'ATTRIBUER' },
    { code: 'REVOKE', nom: 'Révocation de droits', action: 'REVOQUER' },
  ]
  for (const p of permissionCatalogue) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: { nom: p.nom, action: p.action },
      create: p,
    })
  }
  // Table de correspondance code -> id (réelle en base)
  const allPerms = await prisma.permission.findMany()
  const permId: Record<string, number> = {}
  for (const p of allPerms) permId[p.code] = p.id

  // ----- Catalogue complet des rôles métier (RBAC) -----
  const roleCatalogue: { code: string; nom: string; description: string; privilegie: boolean; perms: string[] }[] = [
    // Domaine Annuaire / Identités (Active Directory)
    { code: 'ADMIN-AD', nom: 'Administrateur Active Directory', description: 'Administration complète de l\'annuaire, GPO et comptes à privilèges', privilegie: true, perms: ['READ', 'WRITE', 'CONFIG', 'ADMIN', 'MANAGE_USERS', 'RESET_PWD', 'GRANT', 'REVOKE', 'DELETE'] },
    { code: 'GEST-COMPTES-AD', nom: 'Gestionnaire de comptes (Helpdesk)', description: 'Création/désactivation de comptes et réinitialisation de mots de passe', privilegie: false, perms: ['READ', 'CREATE', 'MANAGE_USERS', 'RESET_PWD'] },
    { code: 'LECTEUR-AD', nom: 'Lecteur Annuaire', description: 'Consultation en lecture seule de l\'annuaire', privilegie: false, perms: ['READ'] },
    // Domaine SOC / Détection (Wazuh, Suricata, OpenVAS)
    { code: 'ANALYSTE-SOC', nom: 'Analyste SOC', description: 'Surveillance et investigation des alertes (Wazuh, Suricata) en lecture', privilegie: false, perms: ['READ', 'MONITOR', 'AUDIT', 'EXPORT'] },
    { code: 'ADMIN-WAZUH', nom: 'Administrateur Wazuh (SIEM)', description: 'Configuration du SIEM, règles de détection et connecteurs', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'MONITOR'] },
    { code: 'ADMIN-SURICATA', nom: 'Administrateur Suricata (IDS/IPS)', description: 'Gestion des sondes et jeux de règles de détection réseau', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'MONITOR'] },
    { code: 'ANALYSTE-VULN', nom: 'Analyste Vulnérabilités', description: 'Lancement des scans OpenVAS et exploitation des rapports', privilegie: false, perms: ['READ', 'SCAN', 'EXPORT'] },
    { code: 'ADMIN-OPENVAS', nom: 'Administrateur OpenVAS', description: 'Configuration du scanner et des tâches d\'analyse', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'SCAN'] },
    { code: 'ADMIN-SEC', nom: 'Administrateur Sécurité', description: 'Configuration transverse des outils de sécurité', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'SCAN'] },
    // Domaine Infrastructure (Nutanix, Zabbix)
    { code: 'ADMIN-INFRA', nom: 'Administrateur Infrastructure', description: 'Administration de la plateforme Nutanix et de la supervision', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'DEPLOY', 'EXECUTE', 'MONITOR'] },
    { code: 'ADMIN-NUTANIX', nom: 'Administrateur Nutanix', description: 'Gestion de la console Prism, des clusters et des VM', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'DEPLOY', 'EXECUTE'] },
    { code: 'OP-NUTANIX', nom: 'Opérateur Infrastructure', description: 'Exploitation courante des VM et supervision de l\'infrastructure', privilegie: false, perms: ['READ', 'EXECUTE', 'MONITOR'] },
    { code: 'ADMIN-ZABBIX', nom: 'Administrateur Supervision (Zabbix)', description: 'Configuration des hôtes, modèles et alertes de supervision', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'MONITOR'] },
    { code: 'LECTEUR-ZABBIX', nom: 'Opérateur Supervision', description: 'Consultation des tableaux de bord de supervision', privilegie: false, perms: ['READ', 'MONITOR'] },
    { code: 'ADMIN-SYS', nom: 'Administrateur Système', description: 'Administration des serveurs et de l\'annuaire', privilegie: true, perms: ['READ', 'WRITE', 'CONFIG', 'ADMIN', 'EXECUTE'] },
    // Domaine Sauvegarde (Veeam)
    { code: 'ADMIN-VEEAM', nom: 'Administrateur Veeam', description: 'Configuration des jobs, répertoires et politiques de sauvegarde', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'BACKUP', 'RESTORE'] },
    { code: 'OP-SAUVEGARDE', nom: 'Opérateur Sauvegarde', description: 'Exécution des sauvegardes et restaurations Veeam', privilegie: true, perms: ['READ', 'BACKUP', 'RESTORE'] },
    // Domaine ITSM / Parc (GLPI)
    { code: 'ADMIN-GLPI', nom: 'Administrateur GLPI', description: 'Administration de l\'ITSM, des droits et des référentiels', privilegie: true, perms: ['READ', 'WRITE', 'CONFIG', 'ADMIN'] },
    { code: 'TECHNICIEN-GLPI', nom: 'Technicien Support', description: 'Traitement des tickets et mise à jour du parc', privilegie: false, perms: ['READ', 'WRITE', 'CREATE'] },
    { code: 'GEST-GLPI', nom: 'Gestionnaire GLPI', description: 'Gestion du parc, des actifs et des tickets', privilegie: false, perms: ['READ', 'WRITE', 'CREATE', 'EXPORT'] },
    // Domaine Finance (ERP)
    { code: 'ADMIN-ERP', nom: 'Administrateur ERP Finance', description: 'Paramétrage et administration du progiciel financier', privilegie: true, perms: ['READ', 'WRITE', 'CONFIG', 'ADMIN'] },
    { code: 'COMPTABLE-ERP', nom: 'Comptable', description: 'Saisie comptable et édition des états financiers', privilegie: false, perms: ['READ', 'WRITE', 'CREATE', 'EXPORT'] },
    { code: 'GEST-PAIE', nom: 'Gestion de la Paie', description: 'Saisie et préparation de la paie', privilegie: false, perms: ['READ', 'WRITE', 'CREATE'] },
    { code: 'VALID-PAY', nom: 'Validation des Paiements', description: 'Validation et exécution des paiements', privilegie: true, perms: ['READ', 'VALIDATE', 'PAY'] },
    // Domaine RH
    { code: 'CONSULT-RH', nom: 'Consultation RH', description: 'Lecture des dossiers RH', privilegie: false, perms: ['READ'] },
    { code: 'GEST-RH', nom: 'Gestionnaire RH', description: 'Gestion des dossiers agents et des données RH', privilegie: false, perms: ['READ', 'WRITE', 'CREATE', 'EXPORT'] },
    // Domaine Messagerie & Accès distant
    { code: 'UTIL-MSG', nom: 'Utilisateur Messagerie', description: 'Usage courant de la messagerie et de la collaboration', privilegie: false, perms: ['READ', 'WRITE'] },
    { code: 'ADMIN-MSG', nom: 'Administrateur Messagerie', description: 'Administration des boîtes, listes et politiques de messagerie', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN', 'MANAGE_USERS'] },
    { code: 'UTIL-VPN', nom: 'Utilisateur VPN', description: 'Accès distant sécurisé au SI', privilegie: false, perms: ['READ'] },
    { code: 'ADMIN-VPN', nom: 'Administrateur VPN', description: 'Configuration des accès distants et des politiques VPN', privilegie: true, perms: ['READ', 'CONFIG', 'ADMIN'] },
    // Domaine Gouvernance / Audit (transverse)
    { code: 'AUDITEUR-SSI', nom: 'Auditeur SSI', description: 'Consultation transversale en lecture seule à des fins d\'audit', privilegie: false, perms: ['READ', 'AUDIT', 'EXPORT'] },
    { code: 'RSSI-GOUV', nom: 'Gouvernance SSI (RSSI)', description: 'Validation des accès sensibles, revue et pilotage de la conformité', privilegie: true, perms: ['READ', 'VALIDATE', 'APPROVE', 'AUDIT', 'GRANT', 'REVOKE'] },
    { code: 'GEST-HABILITATIONS', nom: 'Gestionnaire des Habilitations', description: 'Attribution, modification et révocation des droits (Admin SI)', privilegie: true, perms: ['READ', 'GRANT', 'REVOKE', 'MANAGE_USERS'] },
  ]

  for (const r of roleCatalogue) {
    const roleRow = await prisma.role.upsert({
      where: { code: r.code },
      update: { nom: r.nom, description: r.description, privilegie: r.privilegie, actif: true },
      create: { code: r.code, nom: r.nom, description: r.description, privilegie: r.privilegie, actif: true },
    })
    for (const pc of r.perms) {
      const pid = permId[pc]
      if (!pid) continue
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: roleRow.id, permissionId: pid } },
        update: {},
        create: { roleId: roleRow.id, permissionId: pid },
      })
    }
  }

  // ----- Lot 4 : SI technique (systèmes & bases de données) -----
  const systemesData = [
    { code: 'SRV-APP-01', nom: 'Serveur applicatif principal', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: 'Datacenter interne', description: 'Héberge les applications métier critiques' },
    { code: 'SRV-DB-01', nom: 'Serveur de bases de données', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: 'Datacenter interne', description: 'Cluster de bases de données de production' },
    { code: 'HYP-NUTANIX', nom: 'Cluster Nutanix', type: 'HYPERVISEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: 'Datacenter interne', description: 'Socle de virtualisation hyperconvergé' },
    { code: 'SRV-AD-01', nom: 'Contrôleur de domaine AD', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: 'Datacenter interne', description: 'Active Directory — annuaire central' },
    { code: 'SRV-SEC-01', nom: 'Serveur sécurité (SOC)', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: 'Datacenter interne', description: 'Outils SOC : Wazuh, OpenVAS, Suricata' },
    { code: 'SRV-REC-01', nom: 'Serveur de recette', type: 'SERVEUR', environnement: 'RECETTE', statut: 'MAINTENANCE', hebergement: 'Cloud privé', description: 'Environnement de recette / pré-production' },
  ]
  const systemeByCode: Record<string, number> = {}
  for (const sy of systemesData) {
    const row = await prisma.systeme.upsert({
      where: { code: sy.code },
      update: { nom: sy.nom, type: sy.type, environnement: sy.environnement, statut: sy.statut, hebergement: sy.hebergement, description: sy.description },
      create: sy,
    })
    systemeByCode[sy.code] = row.id
  }

  const basesData = [
    { nom: 'ad_directory', type: 'AUTRE', version: '2019', environnement: 'PRODUCTION', criticite: 'CRITIQUE', statut: 'ACTIF', systemeCode: 'SRV-AD-01' },
    { nom: 'db_erp_finance', type: 'ORACLE', version: '19c', environnement: 'PRODUCTION', criticite: 'CRITIQUE', statut: 'ACTIF', systemeCode: 'SRV-DB-01' },
    { nom: 'db_rh_prod', type: 'POSTGRESQL', version: '15.4', environnement: 'PRODUCTION', criticite: 'HAUTE', statut: 'ACTIF', systemeCode: 'SRV-DB-01' },
    { nom: 'db_glpi', type: 'MYSQL', version: '8.0', environnement: 'PRODUCTION', criticite: 'MOYENNE', statut: 'ACTIF', systemeCode: 'SRV-APP-01' },
    { nom: 'wazuh-indexer', type: 'AUTRE', version: '4.7', environnement: 'PRODUCTION', criticite: 'HAUTE', statut: 'ACTIF', systemeCode: 'SRV-SEC-01' },
    { nom: 'db_zabbix', type: 'POSTGRESQL', version: '14.9', environnement: 'PRODUCTION', criticite: 'MOYENNE', statut: 'ACTIF', systemeCode: 'SRV-APP-01' },
    { nom: 'db_rh_recette', type: 'POSTGRESQL', version: '15.4', environnement: 'RECETTE', criticite: 'FAIBLE', statut: 'MAINTENANCE', systemeCode: 'SRV-REC-01' },
  ]
  for (const b of basesData) {
    const { systemeCode, ...rest } = b
    const payload = { ...rest, systemeId: systemeByCode[systemeCode] ?? null }
    const ex = await prisma.baseDeDonnees.findFirst({ where: { nom: b.nom } })
    if (ex) await prisma.baseDeDonnees.update({ where: { id: ex.id }, data: payload })
    else await prisma.baseDeDonnees.create({ data: payload })
  }

  // Rattachement des applications à leurs systèmes hôtes (updateMany autorisé par safe-seed)
  const rattachements: Record<string, string> = {
    'AD': 'SRV-AD-01', 'ERP-FIN': 'SRV-DB-01', 'RH': 'SRV-DB-01', 'MSG': 'SRV-APP-01',
    'VPN': 'SRV-SEC-01', 'GLPI': 'SRV-APP-01', 'WAZUH': 'SRV-SEC-01', 'NUTANIX': 'HYP-NUTANIX',
    'ZABBIX': 'SRV-APP-01', 'VEEAM': 'SRV-DB-01',
  }
  for (const [appCode, sysCode] of Object.entries(rattachements)) {
    const sid = systemeByCode[sysCode]
    if (sid) await prisma.application.updateMany({ where: { code: appCode }, data: { systemeId: sid } })
  }
  console.log(`SI technique : ${systemesData.length} systèmes et ${basesData.length} bases de données assurés (upsert).`)

  // ----- Lot 5 : Conformité & sécurité -----
  const reglesData = [
    { code: 'PSSI-AC-01', nom: 'Principe du moindre privilège', description: 'Chaque utilisateur ne dispose que des droits strictement nécessaires à sa fonction.', categorie: 'ACCES', reference: 'Art. 8 PSSI', severite: 'HAUTE', statut: 'ACTIVE' },
    { code: 'PSSI-AC-02', nom: 'Revue périodique des habilitations', description: 'Les droits d\'accès sont revus au minimum une fois par an par les responsables.', categorie: 'ACCES', reference: 'Art. 9 PSSI', severite: 'MOYENNE', statut: 'ACTIVE' },
    { code: 'PSSI-MP-01', nom: 'Politique de mots de passe', description: '12 caractères minimum, complexité et rotation des comptes à privilèges tous les 90 jours.', categorie: 'MOT_DE_PASSE', reference: 'Art. 14 PSSI', severite: 'HAUTE', statut: 'ACTIVE' },
    { code: 'PSSI-SOD-01', nom: 'Séparation des tâches', description: 'Interdiction de cumuler demande, validation et attribution d\'une même habilitation.', categorie: 'SEGREGATION', reference: 'Art. 11 PSSI', severite: 'CRITIQUE', statut: 'ACTIVE' },
    { code: 'PSSI-TR-01', nom: 'Journalisation des accès', description: 'Toute action sur les comptes à privilèges est journalisée et conservée 12 mois.', categorie: 'TRACABILITE', reference: 'Art. 17 PSSI', severite: 'HAUTE', statut: 'ACTIVE' },
    { code: 'PSSI-CH-01', nom: 'Chiffrement des données sensibles', description: 'Les bases classées critiques sont chiffrées au repos et en transit.', categorie: 'CHIFFREMENT', reference: 'Art. 20 PSSI', severite: 'HAUTE', statut: 'BROUILLON' },
    { code: 'PSSI-SV-01', nom: 'Sauvegarde et restauration', description: 'Sauvegardes quotidiennes, test de restauration trimestriel.', categorie: 'SAUVEGARDE', reference: 'Art. 22 PSSI', severite: 'MOYENNE', statut: 'ACTIVE' },
  ]
  for (const r of reglesData) {
    await prisma.regleConformite.upsert({ where: { code: r.code }, update: r, create: r })
  }

  const evaluationsData = [
    { titre: 'Comptes à privilèges non nominatifs sur l\'ERP', description: 'Plusieurs comptes d\'administration partagés sur l\'ERP Finance.', cible: 'ERP-FIN', categorie: 'Accès', niveauRisque: 'ELEVE', probabilite: 'Moyenne', impact: 'Fort', mesureAttenuation: 'Nominativer les comptes et activer la rotation des mots de passe.', statut: 'EN_TRAITEMENT', evaluateur: 'Mohammed Alaoui' },
    { titre: 'Absence de MFA sur l\'accès VPN', description: 'L\'accès VPN distant ne requiert pas de double authentification.', cible: 'VPN', categorie: 'Accès', niveauRisque: 'CRITIQUE', probabilite: 'Haute', impact: 'Fort', mesureAttenuation: 'Déployer une authentification à deux facteurs.', statut: 'OUVERTE', evaluateur: 'Mohammed Alaoui' },
    { titre: 'Base RH de recette exposée', description: 'La base RH de recette contient des données réelles non anonymisées.', cible: 'db_rh_recette', categorie: 'Données', niveauRisque: 'MOYEN', probabilite: 'Moyenne', impact: 'Moyen', mesureAttenuation: 'Anonymiser les jeux de données de recette.', statut: 'OUVERTE', evaluateur: 'Youssef Idrissi' },
    { titre: 'Droits résiduels après mobilité', description: 'Des utilisateurs conservent d\'anciens droits après changement de poste.', cible: 'Annuaire AD', categorie: 'Accès', niveauRisque: 'MOYEN', probabilite: 'Haute', impact: 'Moyen', mesureAttenuation: 'Automatiser le processus JML (Joiner-Mover-Leaver).', statut: 'EN_TRAITEMENT', evaluateur: 'Mohammed Alaoui' },
    { titre: 'Serveur de recette en maintenance prolongée', description: 'Le serveur SRV-REC-01 n\'est plus mis à jour depuis 6 mois.', cible: 'SRV-REC-01', categorie: 'Système', niveauRisque: 'FAIBLE', probabilite: 'Faible', impact: 'Faible', mesureAttenuation: 'Planifier la remise à niveau ou la décommission.', statut: 'ACCEPTEE', evaluateur: 'Youssef Idrissi' },
  ]
  for (const e of evaluationsData) {
    const ex = await prisma.evaluationRisque.findFirst({ where: { titre: e.titre } })
    if (ex) await prisma.evaluationRisque.update({ where: { id: ex.id }, data: e })
    else await prisma.evaluationRisque.create({ data: e })
  }

  const evenementsData = [
    { type: 'ANOMALIE_ACCES', source: 'Wazuh', severite: 'HAUTE', description: 'Connexions hors horaires détectées sur un compte d\'administration.', statut: 'EN_COURS', utilisateurConcerne: 'adm-y.idrissi' },
    { type: 'TENTATIVE_INTRUSION', source: 'SIEM', severite: 'CRITIQUE', description: 'Multiples tentatives de connexion échouées sur le VPN depuis une IP externe.', statut: 'NOUVEAU', utilisateurConcerne: null as string | null },
    { type: 'INCIDENT', source: 'GLPI', severite: 'MOYENNE', description: 'Compte de service verrouillé suite à expiration du mot de passe.', statut: 'RESOLU', utilisateurConcerne: 'svc-backup' },
    { type: 'MALWARE', source: 'EDR', severite: 'HAUTE', description: 'Détection d\'un fichier suspect sur un poste de la direction financière.', statut: 'EN_COURS', utilisateurConcerne: 'k.tazi' },
    { type: 'ALERTE', source: 'Zabbix', severite: 'FAIBLE', description: 'Pic d\'utilisation CPU sur le serveur applicatif SRV-APP-01.', statut: 'IGNORE', utilisateurConcerne: null as string | null },
    { type: 'ANOMALIE_ACCES', source: 'AD', severite: 'MOYENNE', description: 'Compte désactivé ayant tenté d\'accéder à une ressource partagée.', statut: 'RESOLU', utilisateurConcerne: 'f.zerhouni' },
  ]
  for (const e of evenementsData) {
    const ex = await prisma.evenementSecurite.findFirst({ where: { description: e.description } })
    if (ex) await prisma.evenementSecurite.update({ where: { id: ex.id }, data: e })
    else await prisma.evenementSecurite.create({ data: e })
  }
  console.log(`Conformité : ${reglesData.length} règles, ${evaluationsData.length} évaluations de risque, ${evenementsData.length} événements de sécurité assurés (upsert).`)


  // Backfill de l'historique des affectations : chaque utilisateur actuellement
  // rattaché à une unité doit disposer d'une affectation active (idempotent).
  const membresRattaches = await prisma.user.findMany({
    where: { uniteId: { not: null } },
    select: { id: true, uniteId: true, unite: { select: { nom: true, entite: { select: { nom: true } } } } },
  })
  let affectationsCreees = 0
  for (const m of membresRattaches) {
    const existante = await prisma.affectationUnite.findFirst({ where: { utilisateurId: m.id, active: true } })
    if (existante) continue
    await prisma.affectationUnite.create({
      data: {
        utilisateurId: m.id,
        uniteId: m.uniteId,
        uniteNom: m.unite?.nom ?? 'Unité',
        entiteNom: m.unite?.entite?.nom ?? null,
        active: true,
        affecteParNom: 'Initialisation historique',
        motif: 'Reprise de l\u2019affectation existante',
      },
    })
    affectationsCreees++
  }
  console.log(`Historique des affectations : ${affectationsCreees} affectation(s) active(s) initialisée(s).`)

  // --- Paramétrage : nomenclatures / modalités configurables (upsert idempotent) ---
  let paramCrees = 0
  for (const cat of CATEGORIES_PARAMETRAGE) {
    let ordre = 0
    for (const v of cat.valeurs) {
      await prisma.parametreValeur.upsert({
        where: { categorie_code: { categorie: cat.categorie, code: v.code } },
        update: {},
        create: {
          categorie: cat.categorie,
          code: v.code,
          libelle: v.libelle,
          couleur: v.couleur ?? null,
          ordre: v.ordre ?? ordre,
          actif: true,
          protege: v.protege ?? false,
        },
      })
      ordre += 1
      paramCrees += 1
    }
  }
  console.log(`Paramétrage : ${paramCrees} valeur(s) de nomenclature initialisée(s).`)

  // Organigramme officiel : import idempotent (upsert par code), rattaché à l'entité ORG.
  const orgRes = await importerOrganigramme(prisma, entite.id)
  console.log(`Organigramme : ${orgRes.crees} unité(s) créée(s), ${orgRes.maj} mise(s) à jour (total ${compterNoeuds()}).`)

  // Provinces / préfectures (fichier Excel delegation) rattachées au nœud DR-PROV.
  const provRes = await importerProvinces(prisma, entite.id)
  console.log(`Provinces : ${provRes.crees} créée(s), ${provRes.maj} mise(s) à jour (total ${PROVINCES.length}).`)

  // Découpage régional (fichier Excel decoupage) : régions sous DR + provinces rattachées à leur région.
  const decRes = await importerDecoupage(prisma, entite.id)
  console.log(`Découpage : ${decRes.regionsCreees} région(s) créée(s), ${decRes.provincesRattachees}/${MAPPING_PROVINCE_REGION.length} province(s) rattachée(s) (total régions ${REGIONS.length}).`)

  // Inventaire des applications informatiques (fichier « Applications informatiques.docx ») dans le Référentiel SI.
  const appsRes = await importerApplicationsSI(prisma)
  console.log(`Applications SI : ${appsRes.crees} créée(s), ${appsRes.maj} mise(s) à jour (total ${appsRes.total}).`)

  // Référentiel GLPI (profils, permissions atomiques avec niveaux, associations rôle→permissions).
  const glpiRes = await importerGlpi(prisma)
  console.log(`Référentiel GLPI : ${glpiRes.permissions} permission(s), ${glpiRes.profils} profil(s) importé(s).`)

  // Référentiel Active Directory (profils AD, permissions atomiques avec niveaux, associations rôle→permissions).
  const adRes = await importerAd(prisma)
  console.log(`Référentiel AD : ${adRes.permissions} permission(s), ${adRes.profils} profil(s) importé(s).`)

  // Référentiel Nutanix (Prism Central / AHV : rôles, permissions atomiques avec niveaux, associations rôle→permissions).
  const nutanixRes = await importerNutanix(prisma)
  console.log(`Référentiel Nutanix : ${nutanixRes.permissions} permission(s), ${nutanixRes.profils} profil(s) importé(s).`)

  // Référentiel Sophos Firewall (XG/XGS + Sophos Central : rôles, permissions atomiques avec niveaux, associations rôle→permissions).
  const sophosRes = await importerSophos(prisma)
  console.log(`Référentiel Sophos : ${sophosRes.permissions} permission(s), ${sophosRes.profils} profil(s) importé(s).`)

  // Référentiel Sophos Connect (client VPN IPsec + SSL VPN : rôles, permissions atomiques avec niveaux, associations rôle→permissions).
  const sophosConnectRes = await importerSophosConnect(prisma)
  console.log(`Référentiel Sophos Connect : ${sophosConnectRes.permissions} permission(s), ${sophosConnectRes.profils} profil(s) importé(s).`)

  // Historique de responsabilité des unités (une responsabilité active par unité avec responsable).
  const respRes = await backfillResponsabilites(prisma)
  console.log(`Responsabilités unités : ${respRes.responsabilitesCreees} créée(s) sur ${respRes.unitesAvecResponsable} unité(s) avec responsable.`)

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
