// Référentiel Active Directory (AD) adapté au SI de la DSI (Entraide Nationale)
// Profils AD, permissions atomiques (avec niveau de privilège) et associations rôle→permissions.
// Intégré au modèle RBAC existant (Role, Permission, RolePermission).
// Niveaux : NORMAL < ELEVE < TRES_ELEVE < CRITIQUE

export type NiveauPrivilege = 'NORMAL' | 'ELEVE' | 'TRES_ELEVE' | 'CRITIQUE'

export interface PermissionAd {
  code: string
  nom: string
  categorie: string // stocké dans Permission.action (ressource AD : AD_USER, AD_GROUP, AD_COMPUTER, AD_OU)
  niveau: NiveauPrivilege
}

export interface ProfilAd {
  code: string
  nom: string
  categorie: string
  description: string
  privilegie: boolean
  permissions: string[] // codes atomiques, ou '*ALL' / '*READ'
}

// ---------------------------------------------------------------------------
// Permissions atomiques
// ---------------------------------------------------------------------------
export const PERMISSIONS_AD: PermissionAd[] = [
  // Catégorie 1 — Utilisateurs (AD_USER)
  { code: 'USER_READ', nom: 'Consulter un compte utilisateur', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_READ_ALL_PROPERTIES', nom: 'Consulter toutes les propriétés', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_CREATE', nom: 'Créer un utilisateur', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_UPDATE', nom: 'Modifier un utilisateur', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_DELETE', nom: 'Supprimer un utilisateur', categorie: 'AD_USER', niveau: 'TRES_ELEVE' },
  { code: 'USER_ENABLE', nom: 'Activer un compte', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_DISABLE', nom: 'Désactiver un compte', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_RESET_PASSWORD', nom: 'Réinitialiser le mot de passe', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_FORCE_PASSWORD_CHANGE', nom: 'Forcer le changement du mot de passe', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_UNLOCK', nom: 'Déverrouiller un compte', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_CHANGE_PASSWORD', nom: 'Autoriser/modifier le mot de passe', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_MOVE', nom: 'Déplacer un utilisateur entre OU', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_RENAME', nom: 'Renommer un compte', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_EXPIRATION', nom: "Définir une date d'expiration", categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_LOGON_HOURS', nom: 'Définir les horaires de connexion', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_LOGON_WORKSTATIONS', nom: 'Limiter les postes autorisés', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_ACCOUNT_RESTRICTIONS', nom: 'Modifier les restrictions du compte', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_MANAGER', nom: 'Modifier le responsable hiérarchique', categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_EMAIL', nom: "Modifier l'adresse de messagerie", categorie: 'AD_USER', niveau: 'ELEVE' },
  { code: 'USER_SET_PHONE', nom: 'Modifier les coordonnées', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_SET_DEPARTMENT', nom: 'Modifier le département', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_SET_TITLE', nom: 'Modifier la fonction', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_SET_DESCRIPTION', nom: 'Modifier la description', categorie: 'AD_USER', niveau: 'NORMAL' },
  { code: 'USER_READ_SECURITY_ATTRIBUTES', nom: 'Consulter les attributs de sécurité', categorie: 'AD_USER', niveau: 'TRES_ELEVE' },

  // Catégorie 2 — Groupes (AD_GROUP)
  { code: 'GROUP_READ', nom: 'Consulter un groupe', categorie: 'AD_GROUP', niveau: 'NORMAL' },
  { code: 'GROUP_CREATE', nom: 'Créer un groupe', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_UPDATE', nom: 'Modifier un groupe', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_DELETE', nom: 'Supprimer un groupe', categorie: 'AD_GROUP', niveau: 'TRES_ELEVE' },
  { code: 'GROUP_RENAME', nom: 'Renommer un groupe', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_ADD_MEMBER', nom: 'Ajouter un membre', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_REMOVE_MEMBER', nom: 'Retirer un membre', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_VIEW_MEMBERS', nom: 'Consulter les membres', categorie: 'AD_GROUP', niveau: 'NORMAL' },
  { code: 'GROUP_VIEW_MEMBER_OF', nom: 'Voir les appartenances', categorie: 'AD_GROUP', niveau: 'NORMAL' },
  { code: 'GROUP_CHANGE_SCOPE', nom: 'Modifier le scope du groupe', categorie: 'AD_GROUP', niveau: 'TRES_ELEVE' },
  { code: 'GROUP_CHANGE_TYPE', nom: 'Modifier le type sécurité/distribution', categorie: 'AD_GROUP', niveau: 'TRES_ELEVE' },
  { code: 'GROUP_MOVE', nom: 'Déplacer un groupe', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_MANAGE_OWNER', nom: 'Modifier le propriétaire', categorie: 'AD_GROUP', niveau: 'TRES_ELEVE' },
  { code: 'GROUP_MANAGE_ATTRIBUTES', nom: 'Modifier les attributs', categorie: 'AD_GROUP', niveau: 'ELEVE' },
  { code: 'GROUP_ADD_MEMBER_PRIVILEGED', nom: 'Ajouter un membre à un groupe privilégié (Domain Admins, Enterprise Admins, etc.)', categorie: 'AD_GROUP', niveau: 'CRITIQUE' },

  // Catégorie 3 — Ordinateurs (AD_COMPUTER)
  { code: 'COMPUTER_READ', nom: 'Consulter un ordinateur', categorie: 'AD_COMPUTER', niveau: 'NORMAL' },
  { code: 'COMPUTER_CREATE', nom: 'Créer un compte ordinateur', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_UPDATE', nom: 'Modifier un compte ordinateur', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_DELETE', nom: 'Supprimer un compte ordinateur', categorie: 'AD_COMPUTER', niveau: 'TRES_ELEVE' },
  { code: 'COMPUTER_ENABLE', nom: 'Activer le compte', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_DISABLE', nom: 'Désactiver le compte', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_RESET_PASSWORD', nom: 'Réinitialiser le secret du compte machine', categorie: 'AD_COMPUTER', niveau: 'TRES_ELEVE' },
  { code: 'COMPUTER_MOVE', nom: 'Déplacer un ordinateur', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_JOIN_DOMAIN', nom: 'Joindre un ordinateur au domaine', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_UNJOIN_DOMAIN', nom: 'Retirer un ordinateur du domaine', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_RENAME', nom: 'Renommer le compte ordinateur', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_MANAGE_ATTRIBUTES', nom: 'Modifier les attributs', categorie: 'AD_COMPUTER', niveau: 'ELEVE' },
  { code: 'COMPUTER_MANAGE_SPN', nom: 'Gérer les SPN', categorie: 'AD_COMPUTER', niveau: 'CRITIQUE' },
  { code: 'COMPUTER_MANAGE_DNS', nom: 'Modifier les attributs DNS', categorie: 'AD_COMPUTER', niveau: 'CRITIQUE' },

  // Catégorie 4 — Unités organisationnelles (AD_OU)
  { code: 'OU_READ', nom: 'Consulter une OU', categorie: 'AD_OU', niveau: 'NORMAL' },
  { code: 'OU_CREATE', nom: 'Créer une OU', categorie: 'AD_OU', niveau: 'TRES_ELEVE' },
  { code: 'OU_UPDATE', nom: 'Modifier une OU', categorie: 'AD_OU', niveau: 'TRES_ELEVE' },
  { code: 'OU_DELETE', nom: 'Supprimer une OU', categorie: 'AD_OU', niveau: 'CRITIQUE' },
  { code: 'OU_RENAME', nom: 'Renommer une OU', categorie: 'AD_OU', niveau: 'TRES_ELEVE' },
  { code: 'OU_MOVE', nom: 'Déplacer une OU', categorie: 'AD_OU', niveau: 'CRITIQUE' },
  { code: 'OU_DELEGATE', nom: 'Déléguer des droits sur une OU', categorie: 'AD_OU', niveau: 'CRITIQUE' },
  { code: 'OU_MANAGE_ACL', nom: "Modifier les ACL de l'OU", categorie: 'AD_OU', niveau: 'CRITIQUE' },
  { code: 'OU_MANAGE_INHERITANCE', nom: "Modifier l'héritage (liens GPO inclus)", categorie: 'AD_OU', niveau: 'CRITIQUE' },
]

// ---------------------------------------------------------------------------
// Regroupements de permissions par ressource (helpers de mapping)
// ---------------------------------------------------------------------------
const codesByCat = (cat: string) => PERMISSIONS_AD.filter((p) => p.categorie === cat).map((p) => p.code)
const ALL_USER = codesByCat('AD_USER')
const ALL_GROUP = codesByCat('AD_GROUP').filter((c) => c !== 'GROUP_ADD_MEMBER_PRIVILEGED')
const ALL_COMPUTER = codesByCat('AD_COMPUTER')
const ALL_OU = codesByCat('AD_OU')

// Profil 1 — Utilisateur standard : lecture de base
const PERMS_UTILISATEUR = ['USER_READ', 'GROUP_READ', 'GROUP_VIEW_MEMBERS', 'COMPUTER_READ', 'OU_READ']

// Profil 2 — Helpdesk : support utilisateurs
const PERMS_HELPDESK = [
  'USER_READ', 'USER_READ_ALL_PROPERTIES', 'USER_UPDATE', 'USER_ENABLE', 'USER_DISABLE',
  'USER_RESET_PASSWORD', 'USER_FORCE_PASSWORD_CHANGE', 'USER_UNLOCK', 'USER_CHANGE_PASSWORD',
  'USER_SET_PHONE', 'USER_SET_EMAIL', 'GROUP_READ', 'GROUP_VIEW_MEMBERS', 'GROUP_VIEW_MEMBER_OF', 'COMPUTER_READ',
]

// Profil 3 — Gestionnaire utilisateurs : toute la ressource AD_USER
const PERMS_GEST_USERS = [...ALL_USER, 'GROUP_READ', 'GROUP_VIEW_MEMBERS', 'GROUP_ADD_MEMBER', 'GROUP_REMOVE_MEMBER', 'OU_READ']

// Profil 4 — Gestionnaire groupes : toute la ressource AD_GROUP (hors ajout privilégié)
const PERMS_GEST_GROUPES = [...ALL_GROUP, 'USER_READ', 'OU_READ']

// Profil 5 — Gestionnaire postes : toute la ressource AD_COMPUTER
const PERMS_GEST_POSTES = [...ALL_COMPUTER, 'OU_READ']

// Profil 6 — Administrateur OU : délégation complète sur une OU (users/groupes/postes + OU)
const PERMS_ADMIN_OU = [...ALL_OU, ...ALL_USER, ...ALL_GROUP, ...ALL_COMPUTER]

// Profil 7 — Administrateur GPO : gestion des stratégies (liens GPO portés par les OU)
const PERMS_ADMIN_GPO = ['OU_READ', 'OU_UPDATE', 'OU_MANAGE_INHERITANCE', 'GROUP_READ', 'GROUP_VIEW_MEMBERS']

// Profil 8 — Administrateur comptes privilégiés : opérations sensibles/critiques
const PERMS_ADMIN_PRIV = [
  'USER_READ', 'USER_READ_SECURITY_ATTRIBUTES', 'USER_DELETE', 'USER_RESET_PASSWORD', 'USER_DISABLE', 'USER_ENABLE',
  'GROUP_READ', 'GROUP_VIEW_MEMBERS', 'GROUP_ADD_MEMBER', 'GROUP_REMOVE_MEMBER', 'GROUP_ADD_MEMBER_PRIVILEGED',
  'GROUP_CHANGE_SCOPE', 'GROUP_CHANGE_TYPE', 'GROUP_MANAGE_OWNER',
  'COMPUTER_RESET_PASSWORD', 'COMPUTER_MANAGE_SPN', 'COMPUTER_MANAGE_DNS', 'OU_MANAGE_ACL', 'OU_DELEGATE',
]

// ---------------------------------------------------------------------------
// Profils AD
// ---------------------------------------------------------------------------
export const PROFILS_AD: ProfilAd[] = [
  { code: 'AD-UTILISATEUR', nom: 'AD — Utilisateur', categorie: 'Standard', description: 'Utilisateur AD standard (consultation de base)', privilegie: false, permissions: PERMS_UTILISATEUR },
  { code: 'AD-HELPDESK', nom: 'AD — Helpdesk', categorie: 'Support', description: 'Support utilisateurs AD (réinitialisation, déverrouillage)', privilegie: false, permissions: PERMS_HELPDESK },
  { code: 'AD-GEST-USERS', nom: 'AD — Gestionnaire utilisateurs', categorie: 'Administration déléguée', description: 'Administration des comptes utilisateurs', privilegie: false, permissions: PERMS_GEST_USERS },
  { code: 'AD-GEST-GROUPES', nom: 'AD — Gestionnaire groupes', categorie: 'Administration déléguée', description: 'Administration des groupes', privilegie: false, permissions: PERMS_GEST_GROUPES },
  { code: 'AD-GEST-POSTES', nom: 'AD — Gestionnaire postes', categorie: 'Administration déléguée', description: 'Administration des comptes ordinateurs', privilegie: false, permissions: PERMS_GEST_POSTES },
  { code: 'AD-ADMIN-OU', nom: 'AD — Administrateur OU', categorie: 'Administration déléguée', description: "Administration déléguée d'une OU", privilegie: true, permissions: PERMS_ADMIN_OU },
  { code: 'AD-ADMIN-GPO', nom: 'AD — Administrateur GPO', categorie: 'Administration', description: 'Administration des stratégies de groupe (GPO)', privilegie: true, permissions: PERMS_ADMIN_GPO },
  { code: 'AD-ADMIN-PRIV', nom: 'AD — Administrateur comptes privilégiés', categorie: 'Administration', description: 'Gestion des comptes et groupes sensibles', privilegie: true, permissions: PERMS_ADMIN_PRIV },
  { code: 'AD-AUDITEUR', nom: 'AD — Auditeur', categorie: 'Audit', description: 'Consultation et audit sans modification', privilegie: false, permissions: ['*READ'] },
  { code: 'AD-ADMIN', nom: 'AD — Administrateur AD', categorie: 'Administration', description: 'Administration complète du domaine', privilegie: true, permissions: ['*ALL'] },
]

function resolveCodes(spec: string[]): string[] {
  if (spec.includes('*ALL')) return PERMISSIONS_AD.map((p) => p.code)
  if (spec.includes('*READ')) {
    return PERMISSIONS_AD
      .filter((p) => /_READ(_ALL_PROPERTIES|_SECURITY_ATTRIBUTES)?$/.test(p.code) || /_VIEW_/.test(p.code) || p.code === 'GROUP_VIEW_MEMBERS')
      .map((p) => p.code)
  }
  return Array.from(new Set(spec))
}

// Importe (idempotent) le référentiel AD dans les tables Role / Permission / RolePermission.
export async function importerAd(prisma: any) {
  // 1) Permissions atomiques
  const permIdByCode = new Map<string, number>()
  for (const p of PERMISSIONS_AD) {
    // Préfixe AD_ en base pour éviter toute collision avec le référentiel GLPI
    // (ex. USER_READ, COMPUTER_CREATE existent aussi côté GLPI).
    const dbCode = 'AD_' + p.code
    const rec = await prisma.permission.upsert({
      where: { code: dbCode },
      update: { nom: p.nom, action: p.categorie, niveau: p.niveau },
      create: { code: dbCode, nom: p.nom, action: p.categorie, niveau: p.niveau },
    })
    // Map keyée sur le code court pour que resolveCodes / mappings continuent de matcher.
    permIdByCode.set(p.code, rec.id)
  }

  // 2) Profils (rôles) + associations
  for (const prof of PROFILS_AD) {
    const role = await prisma.role.upsert({
      where: { code: prof.code },
      update: { nom: prof.nom, description: prof.description, privilegie: prof.privilegie, actif: true },
      create: { code: prof.code, nom: prof.nom, description: prof.description, privilegie: prof.privilegie, actif: true },
    })
    const codes = resolveCodes(prof.permissions)
    for (const c of codes) {
      const pid = permIdByCode.get(c)
      if (!pid) continue
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: pid } },
        update: {},
        create: { roleId: role.id, permissionId: pid },
      })
    }
  }

  return { permissions: PERMISSIONS_AD.length, profils: PROFILS_AD.length }
}
