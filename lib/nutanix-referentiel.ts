// Référentiel Nutanix (Prism Central / AHV) adapté au SI de la DSI (Entraide Nationale)
// Rôles Nutanix, permissions atomiques (avec niveau de privilège) et associations rôle→permissions.
// Intégré au modèle RBAC existant (Role, Permission, RolePermission).
// Niveaux : NORMAL < ELEVE < TRES_ELEVE < CRITIQUE

export type NiveauPrivilege = 'NORMAL' | 'ELEVE' | 'TRES_ELEVE' | 'CRITIQUE'

export interface PermissionNutanix {
  code: string
  nom: string
  categorie: string // stocké dans Permission.action (ressource Nutanix : NUTANIX_PRISM, NUTANIX_VM, ...)
  niveau: NiveauPrivilege
}

export interface ProfilNutanix {
  code: string
  nom: string
  categorie: string
  description: string
  privilegie: boolean
  permissions: string[] // codes atomiques, ou '*ALL' / '*READ'
}

// ---------------------------------------------------------------------------
// Permissions atomiques (14 catégories)
// ---------------------------------------------------------------------------
export const PERMISSIONS_NUTANIX: PermissionNutanix[] = [
  // Catégorie 1 — Prism / Administration (NUTANIX_PRISM)
  { code: 'PRISM_VIEW', nom: 'Consulter Prism', categorie: 'NUTANIX_PRISM', niveau: 'NORMAL' },
  { code: 'PRISM_DASHBOARD_VIEW', nom: 'Consulter les tableaux de bord', categorie: 'NUTANIX_PRISM', niveau: 'NORMAL' },
  { code: 'PRISM_CONFIG_READ', nom: 'Consulter la configuration', categorie: 'NUTANIX_PRISM', niveau: 'ELEVE' },
  { code: 'PRISM_CONFIG_UPDATE', nom: 'Modifier la configuration', categorie: 'NUTANIX_PRISM', niveau: 'CRITIQUE' },
  { code: 'PRISM_SETTINGS_UPDATE', nom: 'Modifier les paramètres Prism', categorie: 'NUTANIX_PRISM', niveau: 'CRITIQUE' },
  { code: 'PRISM_SERVICE_MANAGE', nom: 'Administrer les services', categorie: 'NUTANIX_PRISM', niveau: 'CRITIQUE' },
  { code: 'PRISM_SUPPORT_ACCESS', nom: 'Gérer les accès support', categorie: 'NUTANIX_PRISM', niveau: 'CRITIQUE' },
  { code: 'PRISM_LICENSE_READ', nom: 'Consulter les licences', categorie: 'NUTANIX_PRISM', niveau: 'ELEVE' },
  { code: 'PRISM_LICENSE_MANAGE', nom: 'Gérer les licences', categorie: 'NUTANIX_PRISM', niveau: 'TRES_ELEVE' },
  { code: 'PRISM_API_ACCESS', nom: 'Accéder aux APIs', categorie: 'NUTANIX_PRISM', niveau: 'ELEVE' },
  { code: 'PRISM_SSH_ACCESS', nom: 'Accès SSH', categorie: 'NUTANIX_PRISM', niveau: 'CRITIQUE' },

  // Catégorie 2 — Clusters (NUTANIX_CLUSTER)
  { code: 'CLUSTER_VIEW', nom: 'Consulter le cluster', categorie: 'NUTANIX_CLUSTER', niveau: 'NORMAL' },
  { code: 'CLUSTER_CREATE', nom: 'Créer/enregistrer un cluster', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_UPDATE', nom: 'Modifier la configuration', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_DELETE', nom: 'Supprimer/désenregistrer', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_REGISTER', nom: 'Enregistrer auprès de Prism Central', categorie: 'NUTANIX_CLUSTER', niveau: 'TRES_ELEVE' },
  { code: 'CLUSTER_UNREGISTER', nom: 'Désenregistrer', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_HEALTH_VIEW', nom: "Consulter l'état de santé", categorie: 'NUTANIX_CLUSTER', niveau: 'NORMAL' },
  { code: 'CLUSTER_PERFORMANCE_VIEW', nom: 'Consulter les performances', categorie: 'NUTANIX_CLUSTER', niveau: 'NORMAL' },
  { code: 'CLUSTER_CAPACITY_VIEW', nom: 'Consulter la capacité', categorie: 'NUTANIX_CLUSTER', niveau: 'NORMAL' },
  { code: 'CLUSTER_CONFIG_READ', nom: 'Lire la configuration', categorie: 'NUTANIX_CLUSTER', niveau: 'ELEVE' },
  { code: 'CLUSTER_CONFIG_UPDATE', nom: 'Modifier la configuration', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_UPGRADE', nom: 'Effectuer une mise à niveau', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_SHUTDOWN', nom: 'Arrêter le cluster', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },
  { code: 'CLUSTER_RESTART', nom: 'Redémarrer services/cluster', categorie: 'NUTANIX_CLUSTER', niveau: 'CRITIQUE' },

  // Catégorie 3 — Machines virtuelles (NUTANIX_VM)
  { code: 'VM_VIEW', nom: 'Consulter une VM', categorie: 'NUTANIX_VM', niveau: 'NORMAL' },
  { code: 'VM_CREATE', nom: 'Créer une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_UPDATE', nom: 'Modifier une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_DELETE', nom: 'Supprimer une VM', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_POWER_ON', nom: 'Démarrer une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_POWER_OFF', nom: 'Arrêter une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_RESTART', nom: 'Redémarrer une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_RESET', nom: 'Réinitialiser une VM', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_SHUTDOWN_GUEST', nom: "Arrêter l'OS invité", categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_CONSOLE', nom: 'Ouvrir la console', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_CLONE', nom: 'Cloner une VM', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_SNAPSHOT_CREATE', nom: 'Créer un snapshot', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_SNAPSHOT_DELETE', nom: 'Supprimer un snapshot', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_DISK_ADD', nom: 'Ajouter un disque', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_DISK_UPDATE', nom: 'Modifier un disque', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_DISK_DELETE', nom: 'Supprimer un disque', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_NIC_ADD', nom: 'Ajouter une interface réseau', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_NIC_UPDATE', nom: 'Modifier une interface réseau', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_NIC_DELETE', nom: 'Supprimer une interface réseau', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_MEMORY_UPDATE', nom: 'Modifier la RAM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_CPU_UPDATE', nom: 'Modifier le CPU', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_MIGRATE', nom: 'Migrer une VM', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_LIVE_MIGRATE', nom: 'Migration à chaud', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_MOVE_CLUSTER', nom: 'Déplacer une VM vers un cluster', categorie: 'NUTANIX_VM', niveau: 'CRITIQUE' },
  { code: 'VM_CHANGE_OWNER', nom: 'Modifier le propriétaire', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_CHANGE_PROJECT', nom: 'Modifier le projet', categorie: 'NUTANIX_VM', niveau: 'TRES_ELEVE' },
  { code: 'VM_UPDATE_CATEGORY', nom: 'Modifier les catégories/tags', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },
  { code: 'VM_CUSTOM_ATTRIBUTE_UPDATE', nom: 'Modifier les attributs personnalisés', categorie: 'NUTANIX_VM', niveau: 'ELEVE' },

  // Catégorie 4 — Hôtes / Nodes (NUTANIX_HOST)
  { code: 'HOST_VIEW', nom: 'Consulter un node', categorie: 'NUTANIX_HOST', niveau: 'NORMAL' },
  { code: 'HOST_HEALTH_VIEW', nom: 'Consulter son état', categorie: 'NUTANIX_HOST', niveau: 'NORMAL' },
  { code: 'HOST_PERFORMANCE_VIEW', nom: 'Consulter les performances', categorie: 'NUTANIX_HOST', niveau: 'NORMAL' },
  { code: 'HOST_CONFIG_READ', nom: 'Lire la configuration', categorie: 'NUTANIX_HOST', niveau: 'ELEVE' },
  { code: 'HOST_CONFIG_UPDATE', nom: 'Modifier la configuration', categorie: 'NUTANIX_HOST', niveau: 'CRITIQUE' },
  { code: 'HOST_MAINTENANCE_ENABLE', nom: 'Mettre en maintenance', categorie: 'NUTANIX_HOST', niveau: 'TRES_ELEVE' },
  { code: 'HOST_MAINTENANCE_DISABLE', nom: 'Sortir de maintenance', categorie: 'NUTANIX_HOST', niveau: 'TRES_ELEVE' },
  { code: 'HOST_RESTART', nom: 'Redémarrer un host', categorie: 'NUTANIX_HOST', niveau: 'CRITIQUE' },
  { code: 'HOST_SHUTDOWN', nom: 'Arrêter un host', categorie: 'NUTANIX_HOST', niveau: 'CRITIQUE' },
  { code: 'HOST_REMOVE', nom: 'Retirer un node du cluster', categorie: 'NUTANIX_HOST', niveau: 'CRITIQUE' },
  { code: 'HOST_ADD', nom: 'Ajouter un node', categorie: 'NUTANIX_HOST', niveau: 'CRITIQUE' },

  // Catégorie 5 — Stockage (NUTANIX_STORAGE)
  { code: 'STORAGE_VIEW', nom: 'Consulter le stockage', categorie: 'NUTANIX_STORAGE', niveau: 'NORMAL' },
  { code: 'CONTAINER_CREATE', nom: 'Créer un container', categorie: 'NUTANIX_STORAGE', niveau: 'TRES_ELEVE' },
  { code: 'CONTAINER_UPDATE', nom: 'Modifier un container', categorie: 'NUTANIX_STORAGE', niveau: 'TRES_ELEVE' },
  { code: 'CONTAINER_DELETE', nom: 'Supprimer un container', categorie: 'NUTANIX_STORAGE', niveau: 'CRITIQUE' },
  { code: 'CONTAINER_MOUNT', nom: 'Monter un container', categorie: 'NUTANIX_STORAGE', niveau: 'ELEVE' },
  { code: 'VOLUME_CREATE', nom: 'Créer un volume', categorie: 'NUTANIX_STORAGE', niveau: 'ELEVE' },
  { code: 'VOLUME_READ', nom: 'Consulter un volume', categorie: 'NUTANIX_STORAGE', niveau: 'NORMAL' },
  { code: 'VOLUME_UPDATE', nom: 'Modifier un volume', categorie: 'NUTANIX_STORAGE', niveau: 'ELEVE' },
  { code: 'VOLUME_DELETE', nom: 'Supprimer un volume', categorie: 'NUTANIX_STORAGE', niveau: 'TRES_ELEVE' },
  { code: 'VOLUME_ATTACH', nom: 'Attacher un volume', categorie: 'NUTANIX_STORAGE', niveau: 'ELEVE' },
  { code: 'VOLUME_DETACH', nom: 'Détacher un volume', categorie: 'NUTANIX_STORAGE', niveau: 'TRES_ELEVE' },
  { code: 'STORAGE_CAPACITY_VIEW', nom: 'Consulter la capacité', categorie: 'NUTANIX_STORAGE', niveau: 'NORMAL' },
  { code: 'STORAGE_PERFORMANCE_VIEW', nom: 'Consulter les performances', categorie: 'NUTANIX_STORAGE', niveau: 'NORMAL' },

  // Catégorie 6 — Réseau (NUTANIX_NETWORK)
  { code: 'NETWORK_VIEW', nom: 'Consulter les réseaux', categorie: 'NUTANIX_NETWORK', niveau: 'NORMAL' },
  { code: 'NETWORK_CREATE', nom: 'Créer un réseau', categorie: 'NUTANIX_NETWORK', niveau: 'ELEVE' },
  { code: 'NETWORK_UPDATE', nom: 'Modifier un réseau', categorie: 'NUTANIX_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'NETWORK_DELETE', nom: 'Supprimer un réseau', categorie: 'NUTANIX_NETWORK', niveau: 'CRITIQUE' },
  { code: 'SUBNET_VIEW', nom: 'Consulter un subnet', categorie: 'NUTANIX_NETWORK', niveau: 'NORMAL' },
  { code: 'SUBNET_CREATE', nom: 'Créer un subnet', categorie: 'NUTANIX_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'SUBNET_UPDATE', nom: 'Modifier un subnet', categorie: 'NUTANIX_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'SUBNET_DELETE', nom: 'Supprimer un subnet', categorie: 'NUTANIX_NETWORK', niveau: 'CRITIQUE' },
  { code: 'VLAN_CONFIGURE', nom: 'Configurer un VLAN', categorie: 'NUTANIX_NETWORK', niveau: 'CRITIQUE' },
  { code: 'IPAM_CONFIGURE', nom: 'Configurer IPAM', categorie: 'NUTANIX_NETWORK', niveau: 'CRITIQUE' },
  { code: 'NIC_NETWORK_ASSIGN', nom: 'Affecter une VM à un réseau', categorie: 'NUTANIX_NETWORK', niveau: 'TRES_ELEVE' },

  // Catégorie 7 — Images (NUTANIX_IMAGE)
  { code: 'IMAGE_VIEW', nom: 'Consulter les images', categorie: 'NUTANIX_IMAGE', niveau: 'NORMAL' },
  { code: 'IMAGE_CREATE', nom: 'Importer/créer une image', categorie: 'NUTANIX_IMAGE', niveau: 'ELEVE' },
  { code: 'IMAGE_UPDATE', nom: 'Modifier une image', categorie: 'NUTANIX_IMAGE', niveau: 'ELEVE' },
  { code: 'IMAGE_DELETE', nom: 'Supprimer une image', categorie: 'NUTANIX_IMAGE', niveau: 'TRES_ELEVE' },
  { code: 'IMAGE_UPLOAD', nom: 'Charger une image', categorie: 'NUTANIX_IMAGE', niveau: 'ELEVE' },
  { code: 'IMAGE_DOWNLOAD', nom: 'Télécharger une image', categorie: 'NUTANIX_IMAGE', niveau: 'NORMAL' },
  { code: 'IMAGE_ASSIGN', nom: 'Affecter une image à une VM', categorie: 'NUTANIX_IMAGE', niveau: 'ELEVE' },
  { code: 'IMAGE_MANAGE', nom: 'Administrer le catalogue', categorie: 'NUTANIX_IMAGE', niveau: 'TRES_ELEVE' },

  // Catégorie 8 — Snapshots (NUTANIX_SNAPSHOT)
  { code: 'SNAPSHOT_VIEW', nom: 'Consulter les snapshots', categorie: 'NUTANIX_SNAPSHOT', niveau: 'NORMAL' },
  { code: 'SNAPSHOT_CREATE', nom: 'Créer un snapshot', categorie: 'NUTANIX_SNAPSHOT', niveau: 'ELEVE' },
  { code: 'SNAPSHOT_DELETE', nom: 'Supprimer un snapshot', categorie: 'NUTANIX_SNAPSHOT', niveau: 'TRES_ELEVE' },
  { code: 'SNAPSHOT_RESTORE', nom: 'Restaurer un snapshot', categorie: 'NUTANIX_SNAPSHOT', niveau: 'CRITIQUE' },
  { code: 'SNAPSHOT_CLONE', nom: 'Cloner depuis un snapshot', categorie: 'NUTANIX_SNAPSHOT', niveau: 'TRES_ELEVE' },

  // Catégorie 9 — Protection des données (NUTANIX_PROTECTION)
  { code: 'PROTECTION_POLICY_VIEW', nom: 'Consulter une politique', categorie: 'NUTANIX_PROTECTION', niveau: 'NORMAL' },
  { code: 'PROTECTION_POLICY_CREATE', nom: 'Créer une politique', categorie: 'NUTANIX_PROTECTION', niveau: 'TRES_ELEVE' },
  { code: 'PROTECTION_POLICY_UPDATE', nom: 'Modifier une politique', categorie: 'NUTANIX_PROTECTION', niveau: 'CRITIQUE' },
  { code: 'PROTECTION_POLICY_DELETE', nom: 'Supprimer une politique', categorie: 'NUTANIX_PROTECTION', niveau: 'CRITIQUE' },
  { code: 'REPLICATION_VIEW', nom: 'Consulter la réplication', categorie: 'NUTANIX_PROTECTION', niveau: 'ELEVE' },
  { code: 'REPLICATION_CONFIGURE', nom: 'Configurer la réplication', categorie: 'NUTANIX_PROTECTION', niveau: 'CRITIQUE' },
  { code: 'RECOVERY_POINT_VIEW', nom: 'Consulter les points de récupération', categorie: 'NUTANIX_PROTECTION', niveau: 'ELEVE' },
  { code: 'RECOVERY_POINT_RESTORE', nom: 'Restaurer', categorie: 'NUTANIX_PROTECTION', niveau: 'CRITIQUE' },
  { code: 'DATA_PROTECTION_TEST', nom: 'Tester une restauration', categorie: 'NUTANIX_PROTECTION', niveau: 'TRES_ELEVE' },

  // Catégorie 10 — Disaster Recovery (NUTANIX_DR)
  { code: 'DR_VIEW', nom: 'Consulter le DR', categorie: 'NUTANIX_DR', niveau: 'NORMAL' },
  { code: 'DR_PLAN_CREATE', nom: 'Créer un plan', categorie: 'NUTANIX_DR', niveau: 'TRES_ELEVE' },
  { code: 'DR_PLAN_UPDATE', nom: 'Modifier un plan', categorie: 'NUTANIX_DR', niveau: 'TRES_ELEVE' },
  { code: 'DR_PLAN_DELETE', nom: 'Supprimer un plan', categorie: 'NUTANIX_DR', niveau: 'CRITIQUE' },
  { code: 'DR_PLAN_EXECUTE', nom: 'Exécuter un plan', categorie: 'NUTANIX_DR', niveau: 'CRITIQUE' },
  { code: 'DR_FAILOVER', nom: 'Effectuer un failover', categorie: 'NUTANIX_DR', niveau: 'CRITIQUE' },
  { code: 'DR_FAILBACK', nom: 'Effectuer un failback', categorie: 'NUTANIX_DR', niveau: 'CRITIQUE' },
  { code: 'DR_TEST', nom: 'Tester le DR', categorie: 'NUTANIX_DR', niveau: 'TRES_ELEVE' },
  { code: 'DR_RECOVERY_EXECUTE', nom: 'Exécuter une récupération', categorie: 'NUTANIX_DR', niveau: 'CRITIQUE' },

  // Catégorie 11 — Projects / Self-Service (NUTANIX_PROJECT)
  { code: 'PROJECT_VIEW', nom: 'Consulter un projet', categorie: 'NUTANIX_PROJECT', niveau: 'NORMAL' },
  { code: 'PROJECT_CREATE', nom: 'Créer un projet', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_UPDATE', nom: 'Modifier un projet', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_DELETE', nom: 'Supprimer un projet', categorie: 'NUTANIX_PROJECT', niveau: 'TRES_ELEVE' },
  { code: 'PROJECT_MEMBER_ADD', nom: 'Ajouter un membre', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_MEMBER_REMOVE', nom: 'Retirer un membre', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_ROLE_ASSIGN', nom: 'Affecter un rôle', categorie: 'NUTANIX_PROJECT', niveau: 'TRES_ELEVE' },
  { code: 'PROJECT_QUOTA_UPDATE', nom: 'Modifier un quota', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_VM_CREATE', nom: 'Créer une VM', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_VM_DELETE', nom: 'Supprimer une VM', categorie: 'NUTANIX_PROJECT', niveau: 'TRES_ELEVE' },
  { code: 'PROJECT_NETWORK_MANAGE', nom: 'Gérer les réseaux', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },
  { code: 'PROJECT_IMAGE_MANAGE', nom: 'Gérer les images', categorie: 'NUTANIX_PROJECT', niveau: 'ELEVE' },

  // Catégorie 12 — Categories / Tags (NUTANIX_CATEGORY)
  { code: 'CATEGORY_VIEW', nom: 'Consulter une catégorie', categorie: 'NUTANIX_CATEGORY', niveau: 'NORMAL' },
  { code: 'CATEGORY_CREATE', nom: 'Créer une catégorie', categorie: 'NUTANIX_CATEGORY', niveau: 'ELEVE' },
  { code: 'CATEGORY_UPDATE', nom: 'Modifier une catégorie', categorie: 'NUTANIX_CATEGORY', niveau: 'ELEVE' },
  { code: 'CATEGORY_DELETE', nom: 'Supprimer une catégorie', categorie: 'NUTANIX_CATEGORY', niveau: 'TRES_ELEVE' },
  { code: 'CATEGORY_MAPPING_CREATE', nom: 'Créer un mapping', categorie: 'NUTANIX_CATEGORY', niveau: 'ELEVE' },
  { code: 'CATEGORY_MAPPING_DELETE', nom: 'Supprimer un mapping', categorie: 'NUTANIX_CATEGORY', niveau: 'ELEVE' },
  { code: 'CATEGORY_ASSIGN_VM', nom: 'Affecter une catégorie à une VM', categorie: 'NUTANIX_CATEGORY', niveau: 'NORMAL' },
  { code: 'CATEGORY_REMOVE_VM', nom: 'Retirer une catégorie', categorie: 'NUTANIX_CATEGORY', niveau: 'NORMAL' },

  // Catégorie 13 — IAM / Sécurité / Audit (NUTANIX_IAM)
  // Utilisateurs
  { code: 'USER_VIEW', nom: 'Consulter les utilisateurs', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'USER_CREATE', nom: 'Créer un utilisateur', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'USER_UPDATE', nom: 'Modifier un utilisateur', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'USER_DELETE', nom: 'Supprimer un utilisateur', categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'USER_DISABLE', nom: 'Désactiver un utilisateur', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'GROUP_VIEW', nom: 'Consulter les groupes', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'GROUP_CREATE', nom: 'Créer un groupe', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'GROUP_UPDATE', nom: 'Modifier un groupe', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'GROUP_DELETE', nom: 'Supprimer un groupe', categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'GROUP_MEMBER_ADD', nom: 'Ajouter un membre', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'GROUP_MEMBER_REMOVE', nom: 'Retirer un membre', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  // RBAC
  { code: 'ROLE_VIEW', nom: 'Consulter les rôles', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'ROLE_CREATE', nom: 'Créer un rôle', categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'ROLE_UPDATE', nom: 'Modifier un rôle', categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'ROLE_DELETE', nom: 'Supprimer un rôle', categorie: 'NUTANIX_IAM', niveau: 'CRITIQUE' },
  { code: 'ROLE_PERMISSION_ASSIGN', nom: 'Affecter des permissions', categorie: 'NUTANIX_IAM', niveau: 'CRITIQUE' },
  { code: 'AUTHORIZATION_POLICY_CREATE', nom: "Créer une politique d'autorisation", categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'AUTHORIZATION_POLICY_UPDATE', nom: "Modifier une politique d'autorisation", categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  { code: 'AUTHORIZATION_POLICY_DELETE', nom: "Supprimer une politique d'autorisation", categorie: 'NUTANIX_IAM', niveau: 'CRITIQUE' },
  { code: 'AUTHORIZATION_POLICY_ASSIGN', nom: "Affecter une politique d'autorisation", categorie: 'NUTANIX_IAM', niveau: 'TRES_ELEVE' },
  // Audit
  { code: 'AUDIT_VIEW', nom: "Consulter l'audit", categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'AUDIT_SEARCH', nom: 'Rechercher des événements', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'AUDIT_EXPORT', nom: 'Exporter', categorie: 'NUTANIX_IAM', niveau: 'ELEVE' },
  { code: 'SECURITY_LOG_VIEW', nom: 'Consulter les journaux de sécurité', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'LOGIN_AUDIT_VIEW', nom: 'Auditer les connexions', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },
  { code: 'CONFIGURATION_AUDIT_VIEW', nom: 'Auditer les changements', categorie: 'NUTANIX_IAM', niveau: 'NORMAL' },

  // Catégorie 14 — Nutanix Flow / Microsegmentation (NUTANIX_FLOW)
  { code: 'FLOW_VIEW', nom: 'Consulter Flow', categorie: 'NUTANIX_FLOW', niveau: 'NORMAL' },
  { code: 'FLOW_POLICY_VIEW', nom: 'Consulter les politiques', categorie: 'NUTANIX_FLOW', niveau: 'NORMAL' },
  { code: 'FLOW_POLICY_CREATE', nom: 'Créer une politique', categorie: 'NUTANIX_FLOW', niveau: 'ELEVE' },
  { code: 'FLOW_POLICY_UPDATE', nom: 'Modifier une politique', categorie: 'NUTANIX_FLOW', niveau: 'TRES_ELEVE' },
  { code: 'FLOW_POLICY_DELETE', nom: 'Supprimer une politique', categorie: 'NUTANIX_FLOW', niveau: 'CRITIQUE' },
  { code: 'FLOW_POLICY_APPLY', nom: 'Appliquer une politique', categorie: 'NUTANIX_FLOW', niveau: 'CRITIQUE' },
  { code: 'FLOW_POLICY_ENABLE', nom: 'Activer une politique', categorie: 'NUTANIX_FLOW', niveau: 'CRITIQUE' },
  { code: 'FLOW_POLICY_DISABLE', nom: 'Désactiver une politique', categorie: 'NUTANIX_FLOW', niveau: 'CRITIQUE' },
  { code: 'ADDRESS_GROUP_CREATE', nom: "Créer un groupe d'adresses", categorie: 'NUTANIX_FLOW', niveau: 'ELEVE' },
  { code: 'ADDRESS_GROUP_UPDATE', nom: 'Modifier un groupe', categorie: 'NUTANIX_FLOW', niveau: 'ELEVE' },
  { code: 'ADDRESS_GROUP_DELETE', nom: 'Supprimer un groupe', categorie: 'NUTANIX_FLOW', niveau: 'TRES_ELEVE' },
  { code: 'SERVICE_GROUP_CREATE', nom: 'Créer un groupe de services', categorie: 'NUTANIX_FLOW', niveau: 'ELEVE' },
  { code: 'SERVICE_GROUP_UPDATE', nom: 'Modifier un groupe', categorie: 'NUTANIX_FLOW', niveau: 'ELEVE' },
  { code: 'SERVICE_GROUP_DELETE', nom: 'Supprimer un groupe', categorie: 'NUTANIX_FLOW', niveau: 'TRES_ELEVE' },
]

// ---------------------------------------------------------------------------
// Regroupements de permissions par ressource (helpers de mapping)
// ---------------------------------------------------------------------------
const codesByCat = (cat: string) => PERMISSIONS_NUTANIX.filter((p) => p.categorie === cat).map((p) => p.code)
const isReadCode = (code: string) => /_VIEW$/.test(code) || /_READ$/.test(code)
const ALL_READ = PERMISSIONS_NUTANIX.filter((p) => isReadCode(p.code)).map((p) => p.code)
const AUDIT_CODES = ['AUDIT_VIEW', 'AUDIT_SEARCH', 'AUDIT_EXPORT', 'SECURITY_LOG_VIEW', 'LOGIN_AUDIT_VIEW', 'CONFIGURATION_AUDIT_VIEW']

// Supervision : toutes les consultations + états/perf/capacité
const PERMS_MONITOR = Array.from(new Set([...ALL_READ]))

// Exploitation VM (opérateur)
const PERMS_VM_OPERATOR = ['VM_VIEW', 'VM_POWER_ON', 'VM_POWER_OFF', 'VM_RESTART', 'VM_SHUTDOWN_GUEST', 'VM_CONSOLE', 'VM_SNAPSHOT_CREATE', 'SNAPSHOT_VIEW', 'CLUSTER_VIEW', 'HOST_VIEW']

// Administration VM complète
const PERMS_VM_ADMIN = [...codesByCat('NUTANIX_VM'), 'IMAGE_VIEW', 'IMAGE_ASSIGN', ...codesByCat('NUTANIX_SNAPSHOT'), 'CLUSTER_VIEW', 'STORAGE_VIEW', 'NETWORK_VIEW', 'CATEGORY_VIEW', 'CATEGORY_ASSIGN_VM']

const PERMS_STORAGE_ADMIN = [...codesByCat('NUTANIX_STORAGE'), 'CLUSTER_VIEW']
const PERMS_NETWORK_ADMIN = [...codesByCat('NUTANIX_NETWORK'), 'CLUSTER_VIEW']
const PERMS_CLUSTER_ADMIN = [...codesByCat('NUTANIX_CLUSTER'), ...codesByCat('NUTANIX_HOST'), 'STORAGE_VIEW', 'NETWORK_VIEW']
const PERMS_BACKUP_OPERATOR = [...codesByCat('NUTANIX_PROTECTION'), ...codesByCat('NUTANIX_SNAPSHOT'), 'VM_VIEW', 'VM_SNAPSHOT_CREATE', 'VM_SNAPSHOT_DELETE']
const PERMS_DR_OPERATOR = [...codesByCat('NUTANIX_DR'), 'VM_VIEW', 'PROTECTION_POLICY_VIEW', 'REPLICATION_VIEW', 'RECOVERY_POINT_VIEW']
const PERMS_PROJECT_ADMIN = [...codesByCat('NUTANIX_PROJECT'), ...codesByCat('NUTANIX_CATEGORY')]
const PERMS_FLOW_ADMIN = [...codesByCat('NUTANIX_FLOW')]
const PERMS_IAM_ADMIN = [...codesByCat('NUTANIX_IAM')]
const PERMS_PRISM_ADMIN = [...codesByCat('NUTANIX_PRISM'), 'CLUSTER_VIEW']
// Auditeur sécurité : audit complet + lecture seule globale (sans modification)
const PERMS_SECURITY_AUDITOR = Array.from(new Set([...AUDIT_CODES, ...ALL_READ]))

// ---------------------------------------------------------------------------
// Rôles Nutanix
// ---------------------------------------------------------------------------
export const PROFILS_NUTANIX: ProfilNutanix[] = [
  { code: 'NUTANIX-VIEWER', nom: 'Nutanix — Viewer', categorie: 'Consultation', description: 'Consultation en lecture seule de la plateforme', privilegie: false, permissions: ['*READ'] },
  { code: 'NUTANIX-MONITOR', nom: 'Nutanix — Monitor', categorie: 'Supervision', description: 'Supervision (états, performances, capacité)', privilegie: false, permissions: PERMS_MONITOR },
  { code: 'NUTANIX-VM-OPERATOR', nom: 'Nutanix — Opérateur VM', categorie: 'Exploitation', description: 'Exploitation des machines virtuelles (démarrage, arrêt, console)', privilegie: false, permissions: PERMS_VM_OPERATOR },
  { code: 'NUTANIX-VM-ADMIN', nom: 'Nutanix — Administrateur VM', categorie: 'Administration', description: 'Administration complète des machines virtuelles', privilegie: false, permissions: PERMS_VM_ADMIN },
  { code: 'NUTANIX-STORAGE-ADMIN', nom: 'Nutanix — Administrateur stockage', categorie: 'Administration', description: 'Administration du stockage (containers, volumes)', privilegie: true, permissions: PERMS_STORAGE_ADMIN },
  { code: 'NUTANIX-NETWORK-ADMIN', nom: 'Nutanix — Administrateur réseau', categorie: 'Administration', description: 'Administration du réseau (subnets, VLAN, IPAM)', privilegie: true, permissions: PERMS_NETWORK_ADMIN },
  { code: 'NUTANIX-CLUSTER-ADMIN', nom: 'Nutanix — Administrateur cluster', categorie: 'Administration', description: 'Administration des clusters et des nodes', privilegie: true, permissions: PERMS_CLUSTER_ADMIN },
  { code: 'NUTANIX-BACKUP-OPERATOR', nom: 'Nutanix — Opérateur sauvegarde', categorie: 'Exploitation', description: 'Protection des données et restauration', privilegie: true, permissions: PERMS_BACKUP_OPERATOR },
  { code: 'NUTANIX-DR-OPERATOR', nom: 'Nutanix — Opérateur PRA', categorie: 'Exploitation', description: 'Exploitation du plan de reprise (DR)', privilegie: true, permissions: PERMS_DR_OPERATOR },
  { code: 'NUTANIX-PROJECT-ADMIN', nom: 'Nutanix — Administrateur projets', categorie: 'Administration', description: 'Administration des projets et du self-service', privilegie: false, permissions: PERMS_PROJECT_ADMIN },
  { code: 'NUTANIX-FLOW-ADMIN', nom: 'Nutanix — Administrateur Flow', categorie: 'Administration', description: 'Administration de la microsegmentation (Flow)', privilegie: true, permissions: PERMS_FLOW_ADMIN },
  { code: 'NUTANIX-SECURITY-AUDITOR', nom: 'Nutanix — Auditeur sécurité', categorie: 'Audit', description: "Audit et consultation sans droit de modification", privilegie: false, permissions: PERMS_SECURITY_AUDITOR },
  { code: 'NUTANIX-IAM-ADMIN', nom: 'Nutanix — Administrateur IAM/RBAC', categorie: 'Administration', description: 'Administration des utilisateurs, groupes, rôles et politiques', privilegie: true, permissions: PERMS_IAM_ADMIN },
  { code: 'NUTANIX-PRISM-ADMIN', nom: 'Nutanix — Administrateur Prism', categorie: 'Administration', description: 'Administration de Prism (configuration, services, licences)', privilegie: true, permissions: PERMS_PRISM_ADMIN },
  { code: 'NUTANIX-SUPER-ADMIN', nom: 'Nutanix — Super-Administrateur', categorie: 'Administration', description: 'Administration complète de la plateforme Nutanix', privilegie: true, permissions: ['*ALL'] },
]

function resolveCodes(spec: string[]): string[] {
  if (spec.includes('*ALL')) return PERMISSIONS_NUTANIX.map((p) => p.code)
  if (spec.includes('*READ')) return ALL_READ.slice()
  return Array.from(new Set(spec))
}

// Importe (idempotent) le référentiel Nutanix dans les tables Role / Permission / RolePermission.
export async function importerNutanix(prisma: any) {
  // 1) Permissions atomiques
  const permIdByCode = new Map<string, number>()
  for (const p of PERMISSIONS_NUTANIX) {
    // Préfixe NUTANIX_ en base pour éviter toute collision avec les référentiels GLPI / AD
    // (ex. USER_VIEW, GROUP_CREATE, ROLE_VIEW, IMAGE_VIEW existent aussi ailleurs).
    const dbCode = 'NUTANIX_' + p.code
    const rec = await prisma.permission.upsert({
      where: { code: dbCode },
      update: { nom: p.nom, action: p.categorie, niveau: p.niveau },
      create: { code: dbCode, nom: p.nom, action: p.categorie, niveau: p.niveau },
    })
    // Map keyée sur le code court pour que resolveCodes / mappings continuent de matcher.
    permIdByCode.set(p.code, rec.id)
  }

  // 2) Profils (rôles) + associations
  for (const prof of PROFILS_NUTANIX) {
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

  return { permissions: PERMISSIONS_NUTANIX.length, profils: PROFILS_NUTANIX.length }
}
