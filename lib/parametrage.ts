// Registre central des nomenclatures (modalités configurables) du système.
// Sert à la fois de source des valeurs par défaut (fallback) et de description
// des catégories affichées dans le menu Paramétrage.

export type ValeurDefaut = {
  code: string
  libelle: string
  couleur?: string
  ordre?: number
  protege?: boolean
}

export type CategorieParametre = {
  categorie: string
  label: string
  description: string
  groupe: string
  valeurs: ValeurDefaut[]
}

// NB : les codes doivent rester identiques aux valeurs déjà stockées en base
// (systèmes, applications, règles de conformité, etc.) pour ne rien casser.
export const CATEGORIES_PARAMETRAGE: CategorieParametre[] = [
  // ---- SI technique ----
  {
    categorie: 'SYSTEME_TYPE',
    label: 'Types de système',
    description: 'Nature des systèmes du parc technique',
    groupe: 'SI technique',
    valeurs: [
      { code: 'SERVEUR', libelle: 'Serveur', protege: true },
      { code: 'OS', libelle: 'Système d’exploitation', protege: true },
      { code: 'MIDDLEWARE', libelle: 'Middleware', protege: true },
      { code: 'HYPERVISEUR', libelle: 'Hyperviseur', protege: true },
      { code: 'RESEAU', libelle: 'Réseau', protege: true },
      { code: 'STOCKAGE', libelle: 'Stockage', protege: true },
      { code: 'CONTENEUR', libelle: 'Conteneur', protege: true },
    ],
  },
  {
    categorie: 'BDD_TYPE',
    label: 'Types de base de données',
    description: 'Moteurs de bases de données pris en charge',
    groupe: 'SI technique',
    valeurs: [
      { code: 'POSTGRESQL', libelle: 'PostgreSQL', protege: true },
      { code: 'MYSQL', libelle: 'MySQL', protege: true },
      { code: 'ORACLE', libelle: 'Oracle', protege: true },
      { code: 'SQLSERVER', libelle: 'SQL Server', protege: true },
      { code: 'MONGODB', libelle: 'MongoDB', protege: true },
      { code: 'REDIS', libelle: 'Redis', protege: true },
      { code: 'AUTRE', libelle: 'Autre', protege: true },
    ],
  },
  {
    categorie: 'ENVIRONNEMENT',
    label: 'Environnements',
    description: 'Environnements d’hébergement des systèmes et bases',
    groupe: 'SI technique',
    valeurs: [
      { code: 'PRODUCTION', libelle: 'Production', protege: true },
      { code: 'RECETTE', libelle: 'Recette', protege: true },
      { code: 'DEVELOPPEMENT', libelle: 'Développement', protege: true },
      { code: 'HORS_PROD', libelle: 'Hors production', protege: true },
    ],
  },
  {
    categorie: 'STATUT_TECHNIQUE',
    label: 'Statuts techniques',
    description: 'États d’exploitation des systèmes et bases de données',
    groupe: 'SI technique',
    valeurs: [
      { code: 'ACTIF', libelle: 'Actif', couleur: 'bg-green-100 text-green-700', protege: true },
      { code: 'MAINTENANCE', libelle: 'Maintenance', couleur: 'bg-orange-100 text-orange-700', protege: true },
      { code: 'DECOMMISSIONNE', libelle: 'Décommissionné', couleur: 'bg-gray-200 text-gray-600', protege: true },
    ],
  },
  {
    categorie: 'CRITICITE_TECHNIQUE',
    label: 'Criticités techniques',
    description: 'Niveaux de criticité des systèmes et bases de données',
    groupe: 'SI technique',
    valeurs: [
      { code: 'FAIBLE', libelle: 'Faible', couleur: 'bg-slate-100 text-slate-600', protege: true },
      { code: 'MOYENNE', libelle: 'Moyenne', couleur: 'bg-blue-100 text-blue-700', protege: true },
      { code: 'HAUTE', libelle: 'Haute', couleur: 'bg-orange-100 text-orange-700', protege: true },
      { code: 'CRITIQUE', libelle: 'Critique', couleur: 'bg-red-100 text-red-700', protege: true },
    ],
  },
  // ---- Référentiel applicatif ----
  {
    categorie: 'CRITICITE_APPLICATION',
    label: 'Criticités applicatives',
    description: 'Niveaux de criticité des applications du référentiel',
    groupe: 'Référentiel applicatif',
    valeurs: [
      { code: 'FAIBLE', libelle: 'Faible', couleur: 'bg-green-100 text-green-700 border-green-200', protege: true },
      { code: 'MOYENNE', libelle: 'Moyenne', couleur: 'bg-blue-100 text-blue-700 border-blue-200', protege: true },
      { code: 'ELEVEE', libelle: 'Élevée', couleur: 'bg-orange-100 text-orange-700 border-orange-200', protege: true },
      { code: 'CRITIQUE', libelle: 'Critique', couleur: 'bg-red-100 text-red-700 border-red-200', protege: true },
    ],
  },
  {
    categorie: 'DEVELOPPEMENT_TYPE',
    label: 'Types de développement',
    description: "Origine du développement de l'application (interne ou externe)",
    groupe: 'Référentiel applicatif',
    valeurs: [
      { code: 'INTERNE', libelle: 'Interne', couleur: 'bg-blue-100 text-blue-700 border-blue-200', protege: true },
      { code: 'EXTERNE', libelle: 'Externe', couleur: 'bg-purple-100 text-purple-700 border-purple-200', protege: true },
    ],
  },
  {
    categorie: 'UTILISATION_STATUT',
    label: "Statuts d'utilisation",
    description: "État d'utilisation de l'application dans le cycle de vie",
    groupe: 'Référentiel applicatif',
    valeurs: [
      { code: 'EN_EXPLOITATION', libelle: 'En exploitation', couleur: 'bg-green-100 text-green-700 border-green-200', protege: true },
      { code: 'EN_COURS_MISE_EN_EXPLOITATION', libelle: 'En cours de mise en exploitation', couleur: 'bg-amber-100 text-amber-700 border-amber-200', protege: true },
      { code: 'SUSPENDU', libelle: 'Suspendu', couleur: 'bg-orange-100 text-orange-700 border-orange-200', protege: true },
      { code: 'ABANDONNE', libelle: 'Abandonné', couleur: 'bg-red-100 text-red-700 border-red-200', protege: true },
    ],
  },
  // ---- Conformité : règles ----
  {
    categorie: 'REGLE_CATEGORIE',
    label: 'Catégories de règle de conformité',
    description: 'Domaines couverts par les règles de conformité',
    groupe: 'Conformité',
    valeurs: [
      { code: 'ACCES', libelle: 'Accès', protege: true },
      { code: 'MOT_DE_PASSE', libelle: 'Mot de passe', protege: true },
      { code: 'TRACABILITE', libelle: 'Traçabilité', protege: true },
      { code: 'SEGREGATION', libelle: 'Ségrégation des tâches', protege: true },
      { code: 'CHIFFREMENT', libelle: 'Chiffrement', protege: true },
      { code: 'SAUVEGARDE', libelle: 'Sauvegarde', protege: true },
      { code: 'PHYSIQUE', libelle: 'Sécurité physique', protege: true },
      { code: 'AUTRE', libelle: 'Autre', protege: true },
    ],
  },
  {
    categorie: 'REGLE_SEVERITE',
    label: 'Sévérités de règle',
    description: 'Niveaux de sévérité des règles de conformité',
    groupe: 'Conformité',
    valeurs: [
      { code: 'FAIBLE', libelle: 'Faible', protege: true },
      { code: 'MOYENNE', libelle: 'Moyenne', protege: true },
      { code: 'HAUTE', libelle: 'Haute', protege: true },
      { code: 'CRITIQUE', libelle: 'Critique', protege: true },
    ],
  },
  {
    categorie: 'REGLE_STATUT',
    label: 'Statuts de règle',
    description: 'États d’une règle de conformité',
    groupe: 'Conformité',
    valeurs: [
      { code: 'ACTIVE', libelle: 'Active', protege: true },
      { code: 'BROUILLON', libelle: 'Brouillon', protege: true },
      { code: 'OBSOLETE', libelle: 'Obsolète', protege: true },
    ],
  },
  // ---- Conformité : risques ----
  {
    categorie: 'RISQUE_NIVEAU',
    label: 'Niveaux de risque',
    description: 'Niveaux d’évaluation des risques',
    groupe: 'Conformité',
    valeurs: [
      { code: 'FAIBLE', libelle: 'Faible', protege: true },
      { code: 'MOYEN', libelle: 'Moyen', protege: true },
      { code: 'ELEVE', libelle: 'Élevé', protege: true },
      { code: 'CRITIQUE', libelle: 'Critique', protege: true },
    ],
  },
  {
    categorie: 'RISQUE_STATUT',
    label: 'Statuts de risque',
    description: 'États de traitement des risques',
    groupe: 'Conformité',
    valeurs: [
      { code: 'OUVERTE', libelle: 'Ouverte', protege: true },
      { code: 'EN_TRAITEMENT', libelle: 'En traitement', protege: true },
      { code: 'ACCEPTEE', libelle: 'Acceptée', protege: true },
      { code: 'CLOTUREE', libelle: 'Clôturée', protege: true },
    ],
  },
  // ---- Conformité : événements de sécurité ----
  {
    categorie: 'EVENEMENT_TYPE',
    label: 'Types d’événement de sécurité',
    description: 'Nature des événements de sécurité journalisés',
    groupe: 'Conformité',
    valeurs: [
      { code: 'INCIDENT', libelle: 'Incident', protege: true },
      { code: 'ALERTE', libelle: 'Alerte', protege: true },
      { code: 'TENTATIVE_INTRUSION', libelle: 'Tentative d’intrusion', protege: true },
      { code: 'ANOMALIE_ACCES', libelle: 'Anomalie d’accès', protege: true },
      { code: 'MALWARE', libelle: 'Malware', protege: true },
      { code: 'FUITE_DONNEES', libelle: 'Fuite de données', protege: true },
      { code: 'AUTRE', libelle: 'Autre', protege: true },
    ],
  },
  {
    categorie: 'EVENEMENT_SEVERITE',
    label: 'Sévérités d’événement',
    description: 'Niveaux de sévérité des événements de sécurité',
    groupe: 'Conformité',
    valeurs: [
      { code: 'INFO', libelle: 'Information', protege: true },
      { code: 'FAIBLE', libelle: 'Faible', protege: true },
      { code: 'MOYENNE', libelle: 'Moyenne', protege: true },
      { code: 'HAUTE', libelle: 'Haute', protege: true },
      { code: 'CRITIQUE', libelle: 'Critique', protege: true },
    ],
  },
  {
    categorie: 'EVENEMENT_STATUT',
    label: 'Statuts d’événement',
    description: 'États de traitement des événements de sécurité',
    groupe: 'Conformité',
    valeurs: [
      { code: 'NOUVEAU', libelle: 'Nouveau', protege: true },
      { code: 'EN_COURS', libelle: 'En cours', protege: true },
      { code: 'RESOLU', libelle: 'Résolu', protege: true },
      { code: 'IGNORE', libelle: 'Ignoré', protege: true },
    ],
  },
]

export const getCategorie = (categorie: string) =>
  CATEGORIES_PARAMETRAGE.find((c) => c.categorie === categorie)

// Valeurs par défaut (codes) d’une catégorie — utilisées comme fallback côté UI.
export const defautCodes = (categorie: string): string[] =>
  getCategorie(categorie)?.valeurs.map((v) => v.code) ?? []
