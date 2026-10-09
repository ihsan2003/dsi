// Inventaire des applications informatiques de l'Entraide Nationale.
// Source : fichier « Applications informatiques.docx » fourni par l'utilisateur.
// Import idempotent (upsert par code) dans le Référentiel SI (modèle Application).
// Champs alignés sur les 4 nouveaux champs : typeUtilisation, typeDeveloppement,
// dateDebutExploitation, contraintesLimites (Lot 14).

export type ApplicationImport = {
  code: string
  nom: string
  description?: string | null
  typeUtilisation?: string | null // code UTILISATION_STATUT
  typeDeveloppement?: string | null // code DEVELOPPEMENT_TYPE
  anneeDebut?: number | null // année de début d'exploitation
  contraintesLimites?: string | null
}

export const APPLICATIONS_SI: ApplicationImport[] = [
  {
    code: 'SIIPE',
    nom: 'SIIPE',
    description: "Plateforme de gestion du parcours des enfants en situation difficile qui bénéficient des prestations sociales au sein des centres de l'EN",
    typeUtilisation: 'EN_COURS_MISE_EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: null,
    contraintesLimites: 'Non encore exploitée, réceptionnée en juillet 2023. Existence de 2 SIIPE (EN et ministère).',
  },
  {
    code: 'E-AWARDS',
    nom: 'Gestion et suivi des subventions allouées aux associations (E-AWARDS)',
    description: 'Plateforme de gestion des demandes de subventions par les associations dans le cadre des programmes EPS ; CCS ; ASH',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2019,
    contraintesLimites: 'Des modules dans le système sont non exploités, seule la gestion électronique des demandes est effectuée.',
  },
  {
    code: 'VEILLE-SOCIALE',
    nom: 'Système informatique de la veille sociale',
    description: "Plateforme de veille, d'analyse et de suivi des phénomènes sociaux",
    typeUtilisation: 'ABANDONNE',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: 'Expérience pilote au niveau de Kénitra. Système de collecte de données (gestion des bénéficiaires). DGmind : outil dispositif de veille.',
  },
  {
    code: 'GEMAP',
    nom: 'Solution GEMAP',
    description: "Plateforme pour la gestion des marchés et bons de commandes, ainsi que le budget et l'engagement",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2012,
    contraintesLimites: 'Ajout de nouveaux modules (nouveaux marchés).',
  },
  {
    code: 'ARCHIVAGE-RH-MAARCH',
    nom: 'Archivage RH / Maarch',
    description: "Outil de gestion et d'archivage des documents liés aux carrières du personnel de l'EN",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: null,
    contraintesLimites: 'Migration vers une version récente de Maarch.',
  },
  {
    code: 'SAGE-COMPTA',
    nom: 'Sage Compta',
    description: 'Logiciel de gestion de la comptabilité y compris les immobilisations',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2015,
    contraintesLimites: "Le système n'est pas une solution web, il est donc impossible de l'utiliser au niveau des coordinations.",
  },
  {
    code: 'E-BUDGET2',
    nom: 'e-budget2',
    description: null,
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2015,
    contraintesLimites: null,
  },
  {
    code: 'GESTION-PARTENARIATS',
    nom: 'Gestion des partenariats',
    description: 'Plateforme de gestion des partenariats avec les partenaires au niveau territorial (collecte des informations de partenariat)',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2024,
    contraintesLimites: 'En phase de démarrage.',
  },
  {
    code: 'GSUITE',
    nom: 'Workspace / Gsuite de Google',
    description: 'Messagerie professionnelle et Google Meet (visioconférences)',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: null,
    anneeDebut: null,
    contraintesLimites: null,
  },
  {
    code: 'SITE-WEB-EN',
    nom: 'Site Web EN',
    description: "Portail web de l'Entraide Nationale : présentation de l'établissement, ses activités, ses programmes, ses populations cibles...",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2022,
    contraintesLimites: 'La version française du site web est en cours de réalisation.',
  },
  {
    code: 'INTRANET-TAWASSOL',
    nom: 'Intranet / Tawassol',
    description: "Plateforme offrant au personnel de l'EN un espace dédié pour suivre sa carrière et ses données financières ainsi que l'actualité de l'établissement",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: null,
  },
  {
    code: 'GESTION-INSPECTION',
    nom: "Gestion des missions d'inspection",
    description: "Plateforme de gestion des missions d'inspection réalisées par les équipes d'inspection, ainsi que des modules d'amélioration des procédures",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2024,
    contraintesLimites: 'Ajouter un nouveau module relatif à la gestion des passations.',
  },
  {
    code: 'AIDES-TECHNIQUES',
    nom: 'Plateforme gestion des aides techniques et saisies douanières',
    description: "Gestion des aides techniques au profit des bénéficiaires en situation d'handicap",
    typeUtilisation: 'EN_COURS_MISE_EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2023,
    contraintesLimites: 'En cours de mise en exploitation.',
  },
  {
    code: 'OPERATION-RAMADAN',
    nom: 'Plateforme de gestion « Opération Ramadan »',
    description: 'Plateforme pour suivre la réception et la distribution des aides alimentaires liées à l\'opération Ramadan',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: null,
  },
  {
    code: 'GISSR',
    nom: 'Gestion des centres sociaux (GISSR)',
    description: 'Plateforme de gestion et de suivi des actions GISSR',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2023,
    contraintesLimites: null,
  },
  {
    code: 'PARC-GLPI',
    nom: 'Gestion du parc informatique (GLPI)',
    description: "Outil de suivi du parc informatique et de gestion des incidents",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2024,
    contraintesLimites: 'Sensibiliser les fonctionnaires à la création des tickets et généraliser la plateforme au niveau des provinces.',
  },
  {
    code: 'GESTION-CONGES',
    nom: 'Gestion des congés et déplacements',
    description: 'Plateforme de gestion des congés et des déplacements (ordres de mission)',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: 'Ajouter des modules pour la gestion du personnel (carrière, etc.).',
  },
  {
    code: 'GESTION-CONCOURS',
    nom: 'Gestion Concours',
    description: 'Gestion des examens professionnels internes du personnel',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2019,
    contraintesLimites: null,
  },
  {
    code: 'GESTION-STAGIAIRES',
    nom: 'Gestion des stagiaires',
    description: 'Plateforme de suivi des stagiaires au niveau des centres',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: 2024,
    contraintesLimites: null,
  },
  {
    code: 'GESTION-COURRIER',
    nom: 'Gestion du courrier',
    description: 'Plateforme de suivi du courrier entrant et de son circuit',
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: null,
  },
  {
    code: 'E-LEARNING',
    nom: 'Plateforme e-learning pour les fonctionnaires',
    description: "Plateforme contenant des modules digitalisés liés au métier de l'EN pour renforcer les capacités du personnel",
    typeUtilisation: 'EN_EXPLOITATION',
    typeDeveloppement: 'EXTERNE',
    anneeDebut: 2023,
    contraintesLimites: 'Ajouter de nouveaux modules digitalisés de formation (MOODLE).',
  },
  {
    code: 'MOUAKABA',
    nom: 'Plateforme Mouakaba pour les femmes veuves',
    description: null,
    typeUtilisation: 'SUSPENDU',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: 'Changement du processus.',
  },
  {
    code: 'OI-AR-OP-OV',
    nom: 'OI/AR - OP/OV',
    description: "Application d'accès",
    typeUtilisation: null,
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: null,
  },
  {
    code: 'MAARCH-CENTRAL',
    nom: 'Maarch central (Open source)',
    description: 'Archivage',
    typeUtilisation: 'EN_COURS_MISE_EN_EXPLOITATION',
    typeDeveloppement: 'INTERNE',
    anneeDebut: null,
    contraintesLimites: null,
  },
]

// Importe/actualise les applications de l'inventaire dans le Référentiel SI.
// Upsert par code : crée si absent, met à jour les champs métier sinon.
// Ne touche ni proprietaireId, ni systemeId, ni les ressources/demandes liées.
export async function importerApplicationsSI(prisma: any) {
  let crees = 0
  let maj = 0
  for (const a of APPLICATIONS_SI) {
    const dateDebutExploitation = a.anneeDebut ? new Date(Date.UTC(a.anneeDebut, 0, 1)) : null
    const data = {
      nom: a.nom,
      description: a.description ?? null,
      typeUtilisation: a.typeUtilisation ?? null,
      typeDeveloppement: a.typeDeveloppement ?? null,
      dateDebutExploitation,
      contraintesLimites: a.contraintesLimites ?? null,
    }
    const existing = await prisma.application.findUnique({ where: { code: a.code }, select: { id: true } })
    if (existing) {
      await prisma.application.update({ where: { code: a.code }, data })
      maj += 1
    } else {
      await prisma.application.create({ data: { code: a.code, criticite: 'MOYENNE', ...data } })
      crees += 1
    }
  }
  return { crees, maj, total: APPLICATIONS_SI.length }
}
