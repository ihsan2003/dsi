// Référentiel GLPI adapté au SI de la DSI (Entraide Nationale)
// Profils, permissions atomiques (avec niveau de privilège) et associations rôle→permissions.
// Intégré au modèle RBAC existant (Role, Permission, RolePermission).
// Niveaux : NORMAL < ELEVE < TRES_ELEVE < CRITIQUE

export type NiveauPrivilege = 'NORMAL' | 'ELEVE' | 'TRES_ELEVE' | 'CRITIQUE'

export interface PermissionGlpi {
  code: string
  nom: string
  categorie: string // stocké dans Permission.action (regroupement fonctionnel)
  niveau: NiveauPrivilege
}

export interface ProfilGlpi {
  code: string
  nom: string
  categorie: string
  description: string
  privilegie: boolean
  permissions: string[] // codes de permissions ; '*ALL' = toutes, '*READ' = toutes les lectures + audit
}

// ============ PERMISSIONS ATOMIQUES ============
export const PERMISSIONS_GLPI: PermissionGlpi[] = [
  // 2. Tickets
  { code: 'TICKET_CREATE', nom: 'Créer un ticket', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_READ_OWN', nom: 'Consulter ses tickets', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_UPDATE_OWN', nom: 'Modifier son ticket', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_FOLLOWUP_CREATE_OWN', nom: 'Ajouter un suivi à son ticket', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_DOCUMENT_ADD_OWN', nom: 'Ajouter un document à son ticket', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_READ', nom: 'Consulter les tickets', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_UPDATE', nom: 'Modifier un ticket', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_FOLLOWUP_CREATE', nom: 'Ajouter un suivi', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_TASK_CREATE', nom: 'Ajouter une tâche', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_TASK_UPDATE', nom: 'Modifier une tâche', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_ASSIGN', nom: 'Affecter un ticket', categorie: 'TICKET', niveau: 'ELEVE' },
  { code: 'TICKET_PRIORITY_UPDATE', nom: 'Modifier la priorité', categorie: 'TICKET', niveau: 'ELEVE' },
  { code: 'TICKET_STATUS_UPDATE', nom: 'Modifier le statut', categorie: 'TICKET', niveau: 'NORMAL' },
  { code: 'TICKET_REASSIGN', nom: 'Réaffecter un ticket', categorie: 'TICKET', niveau: 'ELEVE' },
  { code: 'TICKET_CLOSE', nom: 'Valider / clôturer un ticket', categorie: 'TICKET', niveau: 'ELEVE' },
  { code: 'TICKET_DELETE', nom: 'Supprimer un ticket', categorie: 'TICKET', niveau: 'TRES_ELEVE' },
  { code: 'TICKET_READ_ALL', nom: 'Superviser tous les tickets', categorie: 'TICKET', niveau: 'ELEVE' },

  // 3. Suivis, tâches et solutions
  { code: 'FOLLOWUP_READ', nom: 'Consulter les suivis', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'FOLLOWUP_CREATE', nom: 'Créer un suivi', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'FOLLOWUP_UPDATE', nom: 'Modifier un suivi', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'FOLLOWUP_DELETE', nom: 'Supprimer un suivi', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'ELEVE' },
  { code: 'TASK_READ', nom: 'Consulter les tâches', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'TASK_CREATE', nom: 'Créer une tâche', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'TASK_UPDATE', nom: 'Modifier une tâche', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'TASK_DELETE', nom: 'Supprimer une tâche', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'ELEVE' },
  { code: 'SOLUTION_READ', nom: 'Consulter les solutions', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'SOLUTION_CREATE', nom: 'Créer une solution', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'SOLUTION_UPDATE', nom: 'Modifier une solution', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'NORMAL' },
  { code: 'SOLUTION_VALIDATE', nom: 'Valider une solution', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'ELEVE' },
  { code: 'SOLUTION_DELETE', nom: 'Supprimer une solution', categorie: 'SUIVI_TACHE_SOLUTION', niveau: 'ELEVE' },

  // 4. Gestion du parc informatique
  { code: 'COMPUTER_READ', nom: 'Consulter les ordinateurs', categorie: 'PARC', niveau: 'NORMAL' },
  { code: 'COMPUTER_CREATE', nom: 'Créer un ordinateur', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'COMPUTER_UPDATE', nom: 'Modifier un ordinateur', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'COMPUTER_DELETE', nom: 'Supprimer un ordinateur', categorie: 'PARC', niveau: 'TRES_ELEVE' },
  { code: 'SERVER_READ', nom: 'Consulter les serveurs', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'SERVER_UPDATE', nom: 'Modifier les serveurs', categorie: 'PARC', niveau: 'TRES_ELEVE' },
  { code: 'PRINTER_READ', nom: 'Consulter les imprimantes', categorie: 'PARC', niveau: 'NORMAL' },
  { code: 'PRINTER_UPDATE', nom: 'Modifier les imprimantes', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'NETWORK_DEVICE_READ', nom: 'Consulter les équipements réseau', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'NETWORK_DEVICE_UPDATE', nom: 'Modifier les équipements réseau', categorie: 'PARC', niveau: 'TRES_ELEVE' },
  { code: 'SOFTWARE_READ', nom: 'Consulter les logiciels', categorie: 'PARC', niveau: 'NORMAL' },
  { code: 'SOFTWARE_MANAGE', nom: 'Gérer les logiciels', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'LICENSE_MANAGE', nom: 'Gérer les licences', categorie: 'PARC', niveau: 'ELEVE' },
  { code: 'PERIPHERAL_MANAGE', nom: 'Gérer les périphériques', categorie: 'PARC', niveau: 'NORMAL' },
  { code: 'PHONE_MANAGE', nom: 'Gérer les téléphones', categorie: 'PARC', niveau: 'NORMAL' },

  // 5. Inventaire automatique

  { code: 'INVENTORY_READ', nom: 'Consulter les inventaires', categorie: 'INVENTAIRE', niveau: 'NORMAL' },
  { code: 'INVENTORY_RUN', nom: 'Lancer un inventaire', categorie: 'INVENTAIRE', niveau: 'ELEVE' },
  { code: 'INVENTORY_IMPORT', nom: "Importer les données d'inventaire", categorie: 'INVENTAIRE', niveau: 'ELEVE' },
  { code: 'INVENTORY_UPDATE', nom: 'Modifier les informations inventoriées', categorie: 'INVENTAIRE', niveau: 'ELEVE' },
  { code: 'INVENTORY_DELETE', nom: "Supprimer une donnée d'inventaire", categorie: 'INVENTAIRE', niveau: 'TRES_ELEVE' },
  { code: 'INVENTORY_RULE_MANAGE', nom: "Administrer les règles d'inventaire", categorie: 'INVENTAIRE', niveau: 'TRES_ELEVE' },

  // 6. Utilisateurs et comptes GLPI
  { code: 'USER_READ', nom: 'Consulter les utilisateurs', categorie: 'UTILISATEUR', niveau: 'ELEVE' },
  { code: 'USER_CREATE', nom: 'Créer un utilisateur', categorie: 'UTILISATEUR', niveau: 'TRES_ELEVE' },
  { code: 'USER_UPDATE', nom: 'Modifier un utilisateur', categorie: 'UTILISATEUR', niveau: 'TRES_ELEVE' },
  { code: 'USER_DISABLE', nom: 'Désactiver un utilisateur', categorie: 'UTILISATEUR', niveau: 'TRES_ELEVE' },
  { code: 'USER_DELETE', nom: 'Supprimer un utilisateur', categorie: 'UTILISATEUR', niveau: 'TRES_ELEVE' },
  { code: 'USER_PROFILE_ASSIGN', nom: 'Affecter un profil', categorie: 'UTILISATEUR', niveau: 'CRITIQUE' },
  { code: 'USER_ENTITY_ASSIGN', nom: 'Affecter une entité', categorie: 'UTILISATEUR', niveau: 'CRITIQUE' },
  { code: 'GROUP_MANAGE', nom: 'Gérer les groupes', categorie: 'UTILISATEUR', niveau: 'ELEVE' },
  { code: 'PROFILE_MANAGE', nom: 'Gérer les profils', categorie: 'UTILISATEUR', niveau: 'CRITIQUE' },

  // 7. Entités GLPI
  { code: 'ENTITY_READ', nom: 'Consulter les entités', categorie: 'ENTITE', niveau: 'NORMAL' },
  { code: 'ENTITY_CREATE', nom: 'Créer une entité', categorie: 'ENTITE', niveau: 'ELEVE' },
  { code: 'ENTITY_UPDATE', nom: 'Modifier une entité', categorie: 'ENTITE', niveau: 'ELEVE' },
  { code: 'ENTITY_DELETE', nom: 'Supprimer une entité', categorie: 'ENTITE', niveau: 'TRES_ELEVE' },
  { code: 'ENTITY_USER_ASSIGN', nom: 'Affecter un utilisateur à une entité', categorie: 'ENTITE', niveau: 'ELEVE' },
  { code: 'ENTITY_RECURSION_MANAGE', nom: 'Gérer la récursivité', categorie: 'ENTITE', niveau: 'CRITIQUE' },

  // 8. Administration GLPI
  { code: 'CONFIG_READ', nom: 'Consulter la configuration', categorie: 'ADMINISTRATION', niveau: 'ELEVE' },
  { code: 'CONFIG_UPDATE', nom: 'Modifier la configuration', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },
  { code: 'RULE_MANAGE', nom: 'Gérer les règles', categorie: 'ADMINISTRATION', niveau: 'TRES_ELEVE' },
  { code: 'DICTIONARY_MANAGE', nom: 'Gérer les dictionnaires', categorie: 'ADMINISTRATION', niveau: 'TRES_ELEVE' },
  { code: 'NOTIFICATION_MANAGE', nom: 'Gérer les notifications', categorie: 'ADMINISTRATION', niveau: 'ELEVE' },
  { code: 'TEMPLATE_MANAGE', nom: 'Gérer les modèles', categorie: 'ADMINISTRATION', niveau: 'ELEVE' },
  { code: 'QUEUE_MANAGE', nom: "Gérer les files d'attente", categorie: 'ADMINISTRATION', niveau: 'ELEVE' },
  { code: 'CRON_MANAGE', nom: 'Gérer les tâches automatiques', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },
  { code: 'PLUGIN_MANAGE', nom: 'Gérer les plugins', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },
  { code: 'PLUGIN_INSTALL', nom: 'Installer un plugin', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },
  { code: 'PLUGIN_ENABLE_DISABLE', nom: 'Activer / désactiver un plugin', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },
  { code: 'PLUGIN_UNINSTALL', nom: 'Désinstaller un plugin', categorie: 'ADMINISTRATION', niveau: 'CRITIQUE' },

  // 9. Fournisseurs, contrats et achats
  { code: 'SUPPLIER_READ', nom: 'Consulter les fournisseurs', categorie: 'ACHATS', niveau: 'NORMAL' },
  { code: 'SUPPLIER_CREATE', nom: 'Créer un fournisseur', categorie: 'ACHATS', niveau: 'ELEVE' },
  { code: 'SUPPLIER_UPDATE', nom: 'Modifier un fournisseur', categorie: 'ACHATS', niveau: 'ELEVE' },
  { code: 'SUPPLIER_DELETE', nom: 'Supprimer un fournisseur', categorie: 'ACHATS', niveau: 'TRES_ELEVE' },
  { code: 'CONTRACT_READ', nom: 'Consulter les contrats', categorie: 'ACHATS', niveau: 'NORMAL' },
  { code: 'CONTRACT_CREATE', nom: 'Créer un contrat', categorie: 'ACHATS', niveau: 'ELEVE' },
  { code: 'CONTRACT_UPDATE', nom: 'Modifier un contrat', categorie: 'ACHATS', niveau: 'ELEVE' },
  { code: 'CONTRACT_DELETE', nom: 'Supprimer un contrat', categorie: 'ACHATS', niveau: 'TRES_ELEVE' },
  { code: 'DOCUMENT_READ', nom: 'Consulter les documents', categorie: 'ACHATS', niveau: 'NORMAL' },
  { code: 'DOCUMENT_CREATE', nom: 'Ajouter un document', categorie: 'ACHATS', niveau: 'NORMAL' },
  { code: 'DOCUMENT_DELETE', nom: 'Supprimer un document', categorie: 'ACHATS', niveau: 'ELEVE' },

  // 10. Statistiques et reporting
  { code: 'STATISTICS_READ_OWN', nom: 'Consulter ses statistiques', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'STATISTICS_READ_ENTITY', nom: 'Consulter les statistiques de son entité', categorie: 'REPORTING', niveau: 'ELEVE' },
  { code: 'STATISTICS_READ_ALL', nom: 'Consulter toutes les statistiques', categorie: 'REPORTING', niveau: 'ELEVE' },
  { code: 'REPORT_CONFIGURE', nom: 'Configurer les rapports', categorie: 'REPORTING', niveau: 'ELEVE' },
  { code: 'REPORT_TICKET_VOLUME', nom: 'Rapport — volume de tickets', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_SLA', nom: 'Rapport — SLA', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_RESOLUTION_TIME', nom: 'Rapport — temps de résolution', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_OPEN_TICKETS', nom: 'Rapport — tickets ouverts', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_INCIDENTS', nom: 'Rapport — incidents', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_ASSETS', nom: 'Rapport — équipements', categorie: 'REPORTING', niveau: 'NORMAL' },
  { code: 'REPORT_LICENSES', nom: 'Rapport — licences', categorie: 'REPORTING', niveau: 'NORMAL' },

  // 11. Audit et traçabilité
  { code: 'LOG_READ', nom: 'Consulter les journaux', categorie: 'AUDIT', niveau: 'ELEVE' },
  { code: 'HISTORY_READ', nom: 'Consulter les historiques', categorie: 'AUDIT', niveau: 'ELEVE' },
  { code: 'LOG_EXPORT', nom: 'Exporter les journaux', categorie: 'AUDIT', niveau: 'TRES_ELEVE' },
  { code: 'LOGIN_AUDIT_READ', nom: 'Consulter les connexions', categorie: 'AUDIT', niveau: 'ELEVE' },
  { code: 'CHANGE_AUDIT_READ', nom: 'Consulter les modifications', categorie: 'AUDIT', niveau: 'ELEVE' },
]

// ============ PROFILS (RÔLES) ============
const PERMS_DEMANDEUR = [
  'TICKET_CREATE', 'TICKET_READ_OWN', 'TICKET_UPDATE_OWN', 'TICKET_FOLLOWUP_CREATE_OWN', 'TICKET_DOCUMENT_ADD_OWN', 'DOCUMENT_READ',
]
const PERMS_TECHNICIEN = [
  'TICKET_READ', 'TICKET_UPDATE', 'TICKET_FOLLOWUP_CREATE', 'TICKET_TASK_CREATE', 'TICKET_TASK_UPDATE', 'TICKET_ASSIGN', 'TICKET_STATUS_UPDATE',
  'FOLLOWUP_READ', 'FOLLOWUP_CREATE', 'FOLLOWUP_UPDATE', 'TASK_READ', 'TASK_CREATE', 'TASK_UPDATE',
  'SOLUTION_READ', 'SOLUTION_CREATE', 'SOLUTION_UPDATE',
  'COMPUTER_READ', 'PRINTER_READ', 'SOFTWARE_READ', 'PERIPHERAL_MANAGE', 'PHONE_MANAGE',
  'STATISTICS_READ_OWN', 'DOCUMENT_READ', 'DOCUMENT_CREATE',
]
const PERMS_TECH_AVANCE = [
  ...PERMS_TECHNICIEN,
  'TICKET_PRIORITY_UPDATE', 'SOLUTION_VALIDATE', 'FOLLOWUP_DELETE', 'TASK_DELETE',
  'SERVER_READ', 'NETWORK_DEVICE_READ', 'INVENTORY_READ', 'STATISTICS_READ_ENTITY',
]
const PERMS_RESP_HELPDESK = [
  ...PERMS_TECH_AVANCE,
  'TICKET_REASSIGN', 'TICKET_CLOSE', 'TICKET_DELETE', 'TICKET_READ_ALL', 'SOLUTION_DELETE',
  'REPORT_TICKET_VOLUME', 'REPORT_SLA', 'REPORT_RESOLUTION_TIME', 'REPORT_OPEN_TICKETS', 'REPORT_INCIDENTS',
]
const PERMS_GEST_PARC = [
  'COMPUTER_READ', 'COMPUTER_CREATE', 'COMPUTER_UPDATE', 'COMPUTER_DELETE',
  'SERVER_READ', 'SERVER_UPDATE', 'PRINTER_READ', 'PRINTER_UPDATE',
  'NETWORK_DEVICE_READ', 'NETWORK_DEVICE_UPDATE', 'SOFTWARE_READ', 'SOFTWARE_MANAGE',
  'LICENSE_MANAGE', 'PERIPHERAL_MANAGE', 'PHONE_MANAGE',
  'INVENTORY_READ', 'INVENTORY_RUN', 'INVENTORY_IMPORT', 'INVENTORY_UPDATE', 'INVENTORY_DELETE', 'INVENTORY_RULE_MANAGE',
  'REPORT_ASSETS', 'REPORT_LICENSES', 'DOCUMENT_READ',
]
const PERMS_GEST_CONTRATS = [
  'SUPPLIER_READ', 'SUPPLIER_CREATE', 'SUPPLIER_UPDATE', 'SUPPLIER_DELETE',
  'CONTRACT_READ', 'CONTRACT_CREATE', 'CONTRACT_UPDATE', 'CONTRACT_DELETE',
  'DOCUMENT_READ', 'DOCUMENT_CREATE', 'DOCUMENT_DELETE', 'LICENSE_MANAGE', 'REPORT_LICENSES',
]
const PERMS_ADMIN = [
  'USER_READ', 'USER_CREATE', 'USER_UPDATE', 'USER_DISABLE', 'USER_DELETE', 'USER_PROFILE_ASSIGN', 'USER_ENTITY_ASSIGN', 'GROUP_MANAGE', 'PROFILE_MANAGE',
  'ENTITY_READ', 'ENTITY_CREATE', 'ENTITY_UPDATE', 'ENTITY_DELETE', 'ENTITY_USER_ASSIGN', 'ENTITY_RECURSION_MANAGE',
  'CONFIG_READ', 'CONFIG_UPDATE', 'RULE_MANAGE', 'DICTIONARY_MANAGE', 'NOTIFICATION_MANAGE', 'TEMPLATE_MANAGE', 'QUEUE_MANAGE', 'CRON_MANAGE',
  'REPORT_CONFIGURE', 'STATISTICS_READ_ALL', 'LOG_READ', 'HISTORY_READ',
]
const PERMS_RESP_ENTITE = [
  'TICKET_READ_ALL', 'STATISTICS_READ_ENTITY', 'ENTITY_READ',
  'REPORT_TICKET_VOLUME', 'REPORT_OPEN_TICKETS', 'REPORT_INCIDENTS', 'USER_READ',
]

export const PROFILS_GLPI: ProfilGlpi[] = [
  { code: 'GLPI-DEMANDEUR', nom: 'GLPI — Demandeur', categorie: 'Support', description: 'Déclarer et suivre ses tickets', privilegie: false, permissions: PERMS_DEMANDEUR },
  { code: 'GLPI-TECHNICIEN', nom: 'GLPI — Technicien', categorie: 'Support', description: 'Traiter les tickets qui lui sont attribués', privilegie: false, permissions: PERMS_TECHNICIEN },
  { code: 'GLPI-TECH-AVANCE', nom: 'GLPI — Technicien avancé', categorie: 'Support', description: 'Traiter et superviser les tickets', privilegie: true, permissions: PERMS_TECH_AVANCE },
  { code: 'GLPI-RESP-HELPDESK', nom: 'GLPI — Responsable Helpdesk', categorie: 'Support', description: 'Piloter le support et affecter les tickets', privilegie: true, permissions: PERMS_RESP_HELPDESK },
  { code: 'GLPI-GEST-PARC', nom: 'GLPI — Gestionnaire de parc', categorie: 'Parc', description: 'Gérer les équipements et inventaires', privilegie: true, permissions: PERMS_GEST_PARC },
  { code: 'GLPI-GEST-CONTRATS', nom: 'GLPI — Gestionnaire contrats', categorie: 'Parc', description: 'Gérer contrats, fournisseurs et garanties', privilegie: false, permissions: PERMS_GEST_CONTRATS },
  { code: 'GLPI-ADMIN', nom: 'GLPI — Administrateur GLPI', categorie: 'Administration', description: 'Administrer la plateforme GLPI', privilegie: true, permissions: PERMS_ADMIN },
  { code: 'GLPI-SUPER-ADMIN', nom: 'GLPI — Super-Administrateur', categorie: 'Administration', description: "Administrer l'ensemble de GLPI", privilegie: true, permissions: ['*ALL'] },
  { code: 'GLPI-AUDITEUR', nom: 'GLPI — Auditeur', categorie: 'Audit', description: 'Consulter les données et historiques sans modification', privilegie: false, permissions: ['*READ'] },
  { code: 'GLPI-RESP-ENTITE', nom: "GLPI — Responsable d'entité", categorie: 'Métier', description: 'Superviser les tickets de son périmètre', privilegie: false, permissions: PERMS_RESP_ENTITE },
]

function resolveCodes(spec: string[]): string[] {
  if (spec.includes('*ALL')) return PERMISSIONS_GLPI.map((p) => p.code)
  if (spec.includes('*READ')) {
    return PERMISSIONS_GLPI
      .filter((p) => p.categorie === 'AUDIT' || /_READ(_OWN|_ENTITY|_ALL)?$/.test(p.code) || p.code.startsWith('STATISTICS_') || p.code.startsWith('REPORT_'))
      .map((p) => p.code)
  }
  return Array.from(new Set(spec))
}

// Importe (idempotent) le référentiel GLPI dans les tables Role / Permission / RolePermission.
export async function importerGlpi(prisma: any) {
  // 1) Permissions atomiques
  const permIdByCode = new Map<string, number>()
  for (const p of PERMISSIONS_GLPI) {
    const rec = await prisma.permission.upsert({
      where: { code: p.code },
      update: { nom: p.nom, action: p.categorie, niveau: p.niveau },
      create: { code: p.code, nom: p.nom, action: p.categorie, niveau: p.niveau },
    })
    permIdByCode.set(p.code, rec.id)
  }

  // 2) Profils (rôles) + associations
  for (const prof of PROFILS_GLPI) {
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

  return { permissions: PERMISSIONS_GLPI.length, profils: PROFILS_GLPI.length }
}
