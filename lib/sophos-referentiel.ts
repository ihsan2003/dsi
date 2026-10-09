// Référentiel Sophos Firewall (XG / XGS + Sophos Central) adapté au SI de la DSI (Entraide Nationale)
// Rôles Sophos, permissions atomiques (avec niveau de privilège) et associations rôle→permissions.
// Intégré au modèle RBAC existant (Role, Permission, RolePermission).
// Niveaux : NORMAL < ELEVE < TRES_ELEVE < CRITIQUE

export type NiveauPrivilege = 'NORMAL' | 'ELEVE' | 'TRES_ELEVE' | 'CRITIQUE'

export interface PermissionSophos {
  code: string
  nom: string
  categorie: string // stocké dans Permission.action (module Sophos : SOPHOS_ADMINISTRATION, SOPHOS_FIREWALL_RULES, ...)
  niveau: NiveauPrivilege
}

export interface ProfilSophos {
  code: string
  nom: string
  categorie: string
  description: string
  privilegie: boolean
  permissions: string[] // codes atomiques, ou '*ALL' / '*READ'
}

// ---------------------------------------------------------------------------
// Permissions atomiques (37 catégories)
// ---------------------------------------------------------------------------
export const PERMISSIONS_SOPHOS: PermissionSophos[] = [
  // 1 — Administration (SOPHOS_ADMINISTRATION)
  { code: 'FIREWALL_CONFIG_READ', nom: 'Consulter la configuration', categorie: 'SOPHOS_ADMINISTRATION', niveau: 'NORMAL' },
  { code: 'FIREWALL_CONFIG_UPDATE', nom: 'Modifier la configuration', categorie: 'SOPHOS_ADMINISTRATION', niveau: 'ELEVE' },
  { code: 'FIREWALL_STATUS_READ', nom: "Consulter l'état du firewall", categorie: 'SOPHOS_ADMINISTRATION', niveau: 'NORMAL' },
  { code: 'FIREWALL_RESTART', nom: 'Redémarrer le firewall', categorie: 'SOPHOS_ADMINISTRATION', niveau: 'TRES_ELEVE' },
  { code: 'FIREWALL_SHUTDOWN', nom: 'Arrêter le firewall', categorie: 'SOPHOS_ADMINISTRATION', niveau: 'TRES_ELEVE' },
  { code: 'FIREWALL_FACTORY_RESET', nom: 'Réinitialiser le firewall (usine)', categorie: 'SOPHOS_ADMINISTRATION', niveau: 'CRITIQUE' },

  // 2 — Interfaces (SOPHOS_INTERFACES)
  { code: 'INTERFACE_READ', nom: 'Consulter les interfaces', categorie: 'SOPHOS_INTERFACES', niveau: 'NORMAL' },
  { code: 'INTERFACE_CREATE', nom: 'Créer une interface', categorie: 'SOPHOS_INTERFACES', niveau: 'ELEVE' },
  { code: 'INTERFACE_UPDATE', nom: 'Modifier une interface', categorie: 'SOPHOS_INTERFACES', niveau: 'ELEVE' },
  { code: 'INTERFACE_DELETE', nom: 'Supprimer une interface', categorie: 'SOPHOS_INTERFACES', niveau: 'TRES_ELEVE' },

  // 3 — Réseau (SOPHOS_NETWORK)
  { code: 'NETWORK_READ', nom: 'Consulter les réseaux', categorie: 'SOPHOS_NETWORK', niveau: 'NORMAL' },
  { code: 'NETWORK_CREATE', nom: 'Créer un réseau', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'NETWORK_UPDATE', nom: 'Modifier un réseau', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'NETWORK_DELETE', nom: 'Supprimer un réseau', categorie: 'SOPHOS_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'VLAN_CREATE', nom: 'Créer un VLAN', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'VLAN_UPDATE', nom: 'Modifier un VLAN', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'VLAN_DELETE', nom: 'Supprimer un VLAN', categorie: 'SOPHOS_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'ZONE_CREATE', nom: 'Créer une zone', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'ZONE_UPDATE', nom: 'Modifier une zone', categorie: 'SOPHOS_NETWORK', niveau: 'ELEVE' },
  { code: 'ZONE_DELETE', nom: 'Supprimer une zone', categorie: 'SOPHOS_NETWORK', niveau: 'TRES_ELEVE' },

  // 4 — Routage (SOPHOS_ROUTING)
  { code: 'ROUTE_READ', nom: 'Consulter les routes', categorie: 'SOPHOS_ROUTING', niveau: 'NORMAL' },
  { code: 'ROUTE_CREATE', nom: 'Créer une route statique', categorie: 'SOPHOS_ROUTING', niveau: 'ELEVE' },
  { code: 'ROUTE_UPDATE', nom: 'Modifier une route', categorie: 'SOPHOS_ROUTING', niveau: 'ELEVE' },
  { code: 'ROUTE_DELETE', nom: 'Supprimer une route', categorie: 'SOPHOS_ROUTING', niveau: 'TRES_ELEVE' },
  { code: 'SDWAN_ROUTE_UPDATE', nom: 'Configurer le routage SD-WAN', categorie: 'SOPHOS_ROUTING', niveau: 'ELEVE' },

  // 5 — Firewall Rules (SOPHOS_FIREWALL_RULES)
  { code: 'FIREWALL_RULE_READ', nom: 'Consulter les règles', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'NORMAL' },
  { code: 'FIREWALL_RULE_CREATE', nom: 'Créer une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },
  { code: 'FIREWALL_RULE_UPDATE', nom: 'Modifier une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },
  { code: 'FIREWALL_RULE_DELETE', nom: 'Supprimer une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'TRES_ELEVE' },
  { code: 'FIREWALL_RULE_ENABLE', nom: 'Activer une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },
  { code: 'FIREWALL_RULE_DISABLE', nom: 'Désactiver une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },
  { code: 'FIREWALL_RULE_REORDER', nom: "Modifier l'ordre des règles", categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },
  { code: 'FIREWALL_RULE_CLONE', nom: 'Cloner une règle', categorie: 'SOPHOS_FIREWALL_RULES', niveau: 'ELEVE' },

  // 6 — NAT (SOPHOS_NAT)
  { code: 'NAT_RULE_READ', nom: 'Consulter les règles NAT', categorie: 'SOPHOS_NAT', niveau: 'NORMAL' },
  { code: 'NAT_RULE_CREATE', nom: 'Créer une règle NAT', categorie: 'SOPHOS_NAT', niveau: 'ELEVE' },
  { code: 'NAT_RULE_UPDATE', nom: 'Modifier une règle NAT', categorie: 'SOPHOS_NAT', niveau: 'ELEVE' },
  { code: 'NAT_RULE_DELETE', nom: 'Supprimer une règle NAT', categorie: 'SOPHOS_NAT', niveau: 'TRES_ELEVE' },
  { code: 'NAT_RULE_ENABLE', nom: 'Activer une règle NAT', categorie: 'SOPHOS_NAT', niveau: 'ELEVE' },
  { code: 'NAT_RULE_DISABLE', nom: 'Désactiver une règle NAT', categorie: 'SOPHOS_NAT', niveau: 'ELEVE' },

  // 7 — Web Protection (SOPHOS_WEB_PROTECTION)
  { code: 'WEB_POLICY_READ', nom: 'Consulter les politiques Web', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'NORMAL' },
  { code: 'WEB_POLICY_CREATE', nom: 'Créer une politique Web', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'ELEVE' },
  { code: 'WEB_POLICY_UPDATE', nom: 'Modifier une politique Web', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'ELEVE' },
  { code: 'WEB_POLICY_DELETE', nom: 'Supprimer une politique Web', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'TRES_ELEVE' },
  { code: 'URL_GROUP_READ', nom: 'Consulter les groupes URL', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'NORMAL' },
  { code: 'URL_GROUP_CREATE', nom: 'Créer un groupe URL', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'ELEVE' },
  { code: 'URL_GROUP_UPDATE', nom: 'Modifier un groupe URL', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'ELEVE' },
  { code: 'URL_GROUP_DELETE', nom: 'Supprimer un groupe URL', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'TRES_ELEVE' },
  { code: 'WEB_CATEGORY_UPDATE', nom: 'Modifier les catégories Web', categorie: 'SOPHOS_WEB_PROTECTION', niveau: 'ELEVE' },

  // 8 — Application Control (SOPHOS_APP_CONTROL)
  { code: 'APP_CONTROL_READ', nom: 'Consulter Application Control', categorie: 'SOPHOS_APP_CONTROL', niveau: 'NORMAL' },
  { code: 'APP_CONTROL_UPDATE', nom: 'Modifier Application Control', categorie: 'SOPHOS_APP_CONTROL', niveau: 'ELEVE' },
  { code: 'APP_CONTROL_POLICY_CREATE', nom: 'Créer une politique applicative', categorie: 'SOPHOS_APP_CONTROL', niveau: 'ELEVE' },
  { code: 'APP_CONTROL_POLICY_DELETE', nom: 'Supprimer une politique applicative', categorie: 'SOPHOS_APP_CONTROL', niveau: 'TRES_ELEVE' },

  // 9 — IPS (SOPHOS_IPS)
  { code: 'IPS_CONFIG_READ', nom: 'Consulter la configuration IPS', categorie: 'SOPHOS_IPS', niveau: 'NORMAL' },
  { code: 'IPS_CONFIG_UPDATE', nom: 'Modifier IPS', categorie: 'SOPHOS_IPS', niveau: 'ELEVE' },
  { code: 'IPS_POLICY_CREATE', nom: 'Créer une politique IPS', categorie: 'SOPHOS_IPS', niveau: 'ELEVE' },
  { code: 'IPS_POLICY_UPDATE', nom: 'Modifier une politique IPS', categorie: 'SOPHOS_IPS', niveau: 'ELEVE' },
  { code: 'IPS_POLICY_DELETE', nom: 'Supprimer une politique IPS', categorie: 'SOPHOS_IPS', niveau: 'TRES_ELEVE' },

  // 10 — Web Filtering (SOPHOS_WEB_FILTERING)
  { code: 'WEB_FILTER_READ', nom: 'Consulter le filtrage Web', categorie: 'SOPHOS_WEB_FILTERING', niveau: 'NORMAL' },
  { code: 'WEB_FILTER_UPDATE', nom: 'Modifier le filtrage Web', categorie: 'SOPHOS_WEB_FILTERING', niveau: 'ELEVE' },
  { code: 'WEB_FILTER_POLICY_CREATE', nom: 'Créer une politique de filtrage', categorie: 'SOPHOS_WEB_FILTERING', niveau: 'ELEVE' },
  { code: 'WEB_FILTER_POLICY_DELETE', nom: 'Supprimer une politique de filtrage', categorie: 'SOPHOS_WEB_FILTERING', niveau: 'TRES_ELEVE' },

  // 11 — SSL/TLS (SOPHOS_SSL_TLS)
  { code: 'SSL_INSPECTION_READ', nom: "Consulter l'inspection SSL/TLS", categorie: 'SOPHOS_SSL_TLS', niveau: 'NORMAL' },
  { code: 'SSL_INSPECTION_UPDATE', nom: "Modifier l'inspection SSL/TLS", categorie: 'SOPHOS_SSL_TLS', niveau: 'ELEVE' },
  { code: 'SSL_RULE_CREATE', nom: 'Créer une règle SSL/TLS', categorie: 'SOPHOS_SSL_TLS', niveau: 'ELEVE' },
  { code: 'SSL_RULE_DELETE', nom: 'Supprimer une règle SSL/TLS', categorie: 'SOPHOS_SSL_TLS', niveau: 'TRES_ELEVE' },

  // 12 — Antivirus (SOPHOS_ANTIVIRUS)
  { code: 'ANTIVIRUS_CONFIG_READ', nom: "Consulter l'antivirus", categorie: 'SOPHOS_ANTIVIRUS', niveau: 'NORMAL' },
  { code: 'ANTIVIRUS_CONFIG_UPDATE', nom: "Modifier l'antivirus", categorie: 'SOPHOS_ANTIVIRUS', niveau: 'ELEVE' },

  // 13 — Email Protection (SOPHOS_EMAIL_PROTECTION)
  { code: 'EMAIL_PROTECTION_READ', nom: 'Consulter la protection messagerie', categorie: 'SOPHOS_EMAIL_PROTECTION', niveau: 'NORMAL' },
  { code: 'EMAIL_PROTECTION_UPDATE', nom: 'Modifier la protection messagerie', categorie: 'SOPHOS_EMAIL_PROTECTION', niveau: 'ELEVE' },
  { code: 'EMAIL_POLICY_CREATE', nom: 'Créer une politique de messagerie', categorie: 'SOPHOS_EMAIL_PROTECTION', niveau: 'ELEVE' },
  { code: 'EMAIL_POLICY_DELETE', nom: 'Supprimer une politique de messagerie', categorie: 'SOPHOS_EMAIL_PROTECTION', niveau: 'TRES_ELEVE' },

  // 14 — VPN (SOPHOS_VPN)
  { code: 'VPN_READ', nom: 'Consulter la configuration VPN', categorie: 'SOPHOS_VPN', niveau: 'NORMAL' },
  { code: 'VPN_CREATE', nom: 'Créer un VPN', categorie: 'SOPHOS_VPN', niveau: 'ELEVE' },
  { code: 'VPN_UPDATE', nom: 'Modifier un VPN', categorie: 'SOPHOS_VPN', niveau: 'ELEVE' },
  { code: 'VPN_DELETE', nom: 'Supprimer un VPN', categorie: 'SOPHOS_VPN', niveau: 'TRES_ELEVE' },
  { code: 'VPN_ENABLE', nom: 'Activer un VPN', categorie: 'SOPHOS_VPN', niveau: 'ELEVE' },
  { code: 'VPN_DISABLE', nom: 'Désactiver un VPN', categorie: 'SOPHOS_VPN', niveau: 'ELEVE' },
  { code: 'VPN_CONNECT', nom: 'Établir une connexion VPN', categorie: 'SOPHOS_VPN', niveau: 'NORMAL' },
  { code: 'VPN_DISCONNECT', nom: 'Interrompre une connexion VPN', categorie: 'SOPHOS_VPN', niveau: 'ELEVE' },

  // 15 — Remote Access (SOPHOS_REMOTE_ACCESS)
  { code: 'REMOTE_ACCESS_READ', nom: "Consulter l'accès distant", categorie: 'SOPHOS_REMOTE_ACCESS', niveau: 'NORMAL' },
  { code: 'REMOTE_ACCESS_UPDATE', nom: "Configurer l'accès distant", categorie: 'SOPHOS_REMOTE_ACCESS', niveau: 'ELEVE' },
  { code: 'REMOTE_ACCESS_USER_CREATE', nom: 'Créer un accès distant utilisateur', categorie: 'SOPHOS_REMOTE_ACCESS', niveau: 'ELEVE' },
  { code: 'REMOTE_ACCESS_USER_DELETE', nom: 'Supprimer un accès distant utilisateur', categorie: 'SOPHOS_REMOTE_ACCESS', niveau: 'TRES_ELEVE' },

  // 16 — SD-WAN (SOPHOS_SDWAN)
  { code: 'SDWAN_READ', nom: 'Consulter le SD-WAN', categorie: 'SOPHOS_SDWAN', niveau: 'NORMAL' },
  { code: 'SDWAN_CONFIG_UPDATE', nom: 'Configurer le SD-WAN', categorie: 'SOPHOS_SDWAN', niveau: 'ELEVE' },
  { code: 'SDWAN_PROFILE_CREATE', nom: 'Créer un profil SD-WAN', categorie: 'SOPHOS_SDWAN', niveau: 'ELEVE' },
  { code: 'SDWAN_PROFILE_DELETE', nom: 'Supprimer un profil SD-WAN', categorie: 'SOPHOS_SDWAN', niveau: 'TRES_ELEVE' },

  // 17 — DHCP (SOPHOS_DHCP)
  { code: 'DHCP_READ', nom: 'Consulter le DHCP', categorie: 'SOPHOS_DHCP', niveau: 'NORMAL' },
  { code: 'DHCP_CREATE', nom: 'Créer un serveur/étendue DHCP', categorie: 'SOPHOS_DHCP', niveau: 'ELEVE' },
  { code: 'DHCP_UPDATE', nom: 'Modifier le DHCP', categorie: 'SOPHOS_DHCP', niveau: 'ELEVE' },
  { code: 'DHCP_DELETE', nom: 'Supprimer une configuration DHCP', categorie: 'SOPHOS_DHCP', niveau: 'TRES_ELEVE' },

  // 18 — DNS (SOPHOS_DNS)
  { code: 'DNS_READ', nom: 'Consulter le DNS', categorie: 'SOPHOS_DNS', niveau: 'NORMAL' },
  { code: 'DNS_UPDATE', nom: 'Modifier le DNS', categorie: 'SOPHOS_DNS', niveau: 'ELEVE' },
  { code: 'DNS_PROTECTION_UPDATE', nom: 'Configurer DNS Protection', categorie: 'SOPHOS_DNS', niveau: 'ELEVE' },

  // 19 — HA (SOPHOS_HA)
  { code: 'HA_CONFIG_READ', nom: 'Consulter la Haute Disponibilité', categorie: 'SOPHOS_HA', niveau: 'NORMAL' },
  { code: 'HA_CONFIG_UPDATE', nom: 'Configurer la Haute Disponibilité', categorie: 'SOPHOS_HA', niveau: 'TRES_ELEVE' },

  // 20 — Wireless (SOPHOS_WIRELESS)
  { code: 'WIRELESS_READ', nom: 'Consulter le Wireless', categorie: 'SOPHOS_WIRELESS', niveau: 'NORMAL' },
  { code: 'WIRELESS_UPDATE', nom: 'Configurer le Wireless', categorie: 'SOPHOS_WIRELESS', niveau: 'ELEVE' },
  { code: 'WIRELESS_NETWORK_CREATE', nom: 'Créer un réseau Wireless', categorie: 'SOPHOS_WIRELESS', niveau: 'ELEVE' },
  { code: 'WIRELESS_NETWORK_DELETE', nom: 'Supprimer un réseau Wireless', categorie: 'SOPHOS_WIRELESS', niveau: 'TRES_ELEVE' },

  // 21 — Authentication (SOPHOS_AUTHENTICATION)
  { code: 'AUTHENTICATION_CONFIG_READ', nom: "Consulter l'authentification", categorie: 'SOPHOS_AUTHENTICATION', niveau: 'NORMAL' },
  { code: 'AUTHENTICATION_CONFIG_UPDATE', nom: 'Modifier LDAP/AD/RADIUS/etc.', categorie: 'SOPHOS_AUTHENTICATION', niveau: 'ELEVE' },
  { code: 'LDAP_CONFIG_UPDATE', nom: 'Configurer LDAP/AD', categorie: 'SOPHOS_AUTHENTICATION', niveau: 'ELEVE' },
  { code: 'RADIUS_CONFIG_UPDATE', nom: 'Configurer RADIUS', categorie: 'SOPHOS_AUTHENTICATION', niveau: 'ELEVE' },
  { code: 'MFA_CONFIG_UPDATE', nom: 'Modifier la MFA', categorie: 'SOPHOS_AUTHENTICATION', niveau: 'ELEVE' },

  // 22 — Certificates (SOPHOS_CERTIFICATES)
  { code: 'CERTIFICATE_READ', nom: 'Consulter les certificats', categorie: 'SOPHOS_CERTIFICATES', niveau: 'NORMAL' },
  { code: 'CERTIFICATE_IMPORT', nom: 'Importer un certificat', categorie: 'SOPHOS_CERTIFICATES', niveau: 'ELEVE' },
  { code: 'CERTIFICATE_CREATE', nom: 'Créer un certificat', categorie: 'SOPHOS_CERTIFICATES', niveau: 'ELEVE' },
  { code: 'CERTIFICATE_UPDATE', nom: 'Renouveler/modifier un certificat', categorie: 'SOPHOS_CERTIFICATES', niveau: 'ELEVE' },
  { code: 'CERTIFICATE_DELETE', nom: 'Supprimer un certificat', categorie: 'SOPHOS_CERTIFICATES', niveau: 'TRES_ELEVE' },

  // 23 — Users (SOPHOS_USERS)
  { code: 'USER_READ', nom: 'Consulter les utilisateurs', categorie: 'SOPHOS_USERS', niveau: 'NORMAL' },
  { code: 'USER_CREATE', nom: 'Créer un utilisateur', categorie: 'SOPHOS_USERS', niveau: 'ELEVE' },
  { code: 'USER_UPDATE', nom: 'Modifier un utilisateur', categorie: 'SOPHOS_USERS', niveau: 'ELEVE' },
  { code: 'USER_DELETE', nom: 'Supprimer un utilisateur', categorie: 'SOPHOS_USERS', niveau: 'TRES_ELEVE' },
  { code: 'USER_DISABLE', nom: 'Désactiver un utilisateur', categorie: 'SOPHOS_USERS', niveau: 'ELEVE' },

  // 24 — Groups (SOPHOS_GROUPS)
  { code: 'GROUP_READ', nom: 'Consulter les groupes', categorie: 'SOPHOS_GROUPS', niveau: 'NORMAL' },
  { code: 'GROUP_CREATE', nom: 'Créer un groupe', categorie: 'SOPHOS_GROUPS', niveau: 'ELEVE' },
  { code: 'GROUP_UPDATE', nom: 'Modifier un groupe', categorie: 'SOPHOS_GROUPS', niveau: 'ELEVE' },
  { code: 'GROUP_DELETE', nom: 'Supprimer un groupe', categorie: 'SOPHOS_GROUPS', niveau: 'TRES_ELEVE' },

  // 25 — Administrators (SOPHOS_ADMINISTRATORS)
  { code: 'ADMIN_READ', nom: 'Consulter les comptes administrateurs', categorie: 'SOPHOS_ADMINISTRATORS', niveau: 'NORMAL' },
  { code: 'ADMIN_CREATE', nom: 'Créer un compte administrateur', categorie: 'SOPHOS_ADMINISTRATORS', niveau: 'TRES_ELEVE' },
  { code: 'ADMIN_UPDATE', nom: 'Modifier un compte administrateur', categorie: 'SOPHOS_ADMINISTRATORS', niveau: 'TRES_ELEVE' },
  { code: 'ADMIN_DELETE', nom: 'Supprimer un compte administrateur', categorie: 'SOPHOS_ADMINISTRATORS', niveau: 'CRITIQUE' },
  { code: 'ADMIN_PROFILE_UPDATE', nom: "Modifier un profil d'administration", categorie: 'SOPHOS_ADMINISTRATORS', niveau: 'TRES_ELEVE' },

  // 26 — Device Access (SOPHOS_DEVICE_ACCESS)
  { code: 'DEVICE_ACCESS_READ', nom: 'Consulter les accès aux services du firewall', categorie: 'SOPHOS_DEVICE_ACCESS', niveau: 'NORMAL' },
  { code: 'DEVICE_ACCESS_UPDATE', nom: 'Gérer les accès aux services (HTTPS, SSH, ping...)', categorie: 'SOPHOS_DEVICE_ACCESS', niveau: 'TRES_ELEVE' },

  // 27 — Logs (SOPHOS_LOGS)
  { code: 'LOG_READ', nom: 'Consulter les logs', categorie: 'SOPHOS_LOGS', niveau: 'NORMAL' },
  { code: 'LOG_SEARCH', nom: 'Rechercher dans les logs', categorie: 'SOPHOS_LOGS', niveau: 'NORMAL' },
  { code: 'LOG_EXPORT', nom: 'Exporter les logs', categorie: 'SOPHOS_LOGS', niveau: 'ELEVE' },

  // 28 — Reports (SOPHOS_REPORTS)
  { code: 'REPORT_READ', nom: 'Consulter les rapports', categorie: 'SOPHOS_REPORTS', niveau: 'NORMAL' },
  { code: 'REPORT_GENERATE', nom: 'Générer un rapport', categorie: 'SOPHOS_REPORTS', niveau: 'NORMAL' },
  { code: 'REPORT_EXPORT', nom: 'Exporter un rapport', categorie: 'SOPHOS_REPORTS', niveau: 'ELEVE' },

  // 29 — Monitoring (SOPHOS_MONITORING)
  { code: 'MONITORING_READ', nom: "Consulter l'état et l'activité", categorie: 'SOPHOS_MONITORING', niveau: 'NORMAL' },
  { code: 'MONITORING_HEALTH_READ', nom: 'Consulter la santé (CPU, RAM, interfaces)', categorie: 'SOPHOS_MONITORING', niveau: 'NORMAL' },

  // 30 — Diagnostics (SOPHOS_DIAGNOSTICS)
  { code: 'DIAG_PING', nom: 'Exécuter un ping', categorie: 'SOPHOS_DIAGNOSTICS', niveau: 'NORMAL' },
  { code: 'DIAG_TRACEROUTE', nom: 'Exécuter un traceroute', categorie: 'SOPHOS_DIAGNOSTICS', niveau: 'NORMAL' },
  { code: 'DIAG_PACKET_CAPTURE', nom: 'Effectuer une capture de paquets', categorie: 'SOPHOS_DIAGNOSTICS', niveau: 'ELEVE' },
  { code: 'DIAG_TOOLS', nom: 'Utiliser les outils de diagnostic', categorie: 'SOPHOS_DIAGNOSTICS', niveau: 'ELEVE' },

  // 31 — Backup (SOPHOS_BACKUP)
  { code: 'BACKUP_READ', nom: 'Consulter les sauvegardes', categorie: 'SOPHOS_BACKUP', niveau: 'NORMAL' },
  { code: 'BACKUP_CREATE', nom: 'Créer une sauvegarde', categorie: 'SOPHOS_BACKUP', niveau: 'ELEVE' },
  { code: 'BACKUP_RESTORE', nom: 'Restaurer une sauvegarde', categorie: 'SOPHOS_BACKUP', niveau: 'CRITIQUE' },
  { code: 'BACKUP_EXPORT', nom: 'Exporter une sauvegarde', categorie: 'SOPHOS_BACKUP', niveau: 'ELEVE' },

  // 32 — Firmware (SOPHOS_FIRMWARE)
  { code: 'FIRMWARE_READ', nom: 'Consulter le firmware', categorie: 'SOPHOS_FIRMWARE', niveau: 'NORMAL' },
  { code: 'FIRMWARE_UPDATE', nom: 'Mettre à jour le firmware', categorie: 'SOPHOS_FIRMWARE', niveau: 'CRITIQUE' },

  // 33 — License (SOPHOS_LICENSE)
  { code: 'LICENSE_READ', nom: 'Consulter les licences', categorie: 'SOPHOS_LICENSE', niveau: 'NORMAL' },
  { code: 'LICENSE_UPDATE', nom: 'Gérer les licences', categorie: 'SOPHOS_LICENSE', niveau: 'TRES_ELEVE' },

  // 34 — Configuration (SOPHOS_CONFIGURATION)
  { code: 'CONFIG_EXPORT', nom: 'Exporter la configuration', categorie: 'SOPHOS_CONFIGURATION', niveau: 'ELEVE' },
  { code: 'CONFIG_IMPORT', nom: 'Importer la configuration', categorie: 'SOPHOS_CONFIGURATION', niveau: 'CRITIQUE' },

  // 35 — API (SOPHOS_API)
  { code: 'API_READ', nom: 'Consulter la configuration API', categorie: 'SOPHOS_API', niveau: 'NORMAL' },
  { code: 'API_USE', nom: 'Utiliser les API', categorie: 'SOPHOS_API', niveau: 'ELEVE' },
  { code: 'API_KEY_CREATE', nom: 'Créer une clé API', categorie: 'SOPHOS_API', niveau: 'TRES_ELEVE' },
  { code: 'API_KEY_DELETE', nom: 'Supprimer une clé API', categorie: 'SOPHOS_API', niveau: 'TRES_ELEVE' },

  // 36 — Sophos Central (SOPHOS_CENTRAL)
  { code: 'CENTRAL_READ', nom: 'Consulter le firewall dans Sophos Central', categorie: 'SOPHOS_CENTRAL', niveau: 'NORMAL' },
  { code: 'CENTRAL_REGISTER', nom: 'Enregistrer le firewall dans Central', categorie: 'SOPHOS_CENTRAL', niveau: 'TRES_ELEVE' },
  { code: 'CENTRAL_DEREGISTER', nom: 'Désenregistrer le firewall de Central', categorie: 'SOPHOS_CENTRAL', niveau: 'CRITIQUE' },
  { code: 'CENTRAL_MANAGE', nom: 'Gérer le firewall depuis Central', categorie: 'SOPHOS_CENTRAL', niveau: 'TRES_ELEVE' },

  // 37 — Audit (SOPHOS_AUDIT)
  { code: 'AUDIT_LOG_READ', nom: "Consulter les traces d'administration", categorie: 'SOPHOS_AUDIT', niveau: 'NORMAL' },
  { code: 'AUDIT_LOG_EXPORT', nom: "Exporter les traces d'administration", categorie: 'SOPHOS_AUDIT', niveau: 'ELEVE' },
]

// ---------------------------------------------------------------------------
// Regroupements de permissions par catégorie (helpers de mapping)
// ---------------------------------------------------------------------------
const codesByCat = (cat: string) => PERMISSIONS_SOPHOS.filter((p) => p.categorie === cat).map((p) => p.code)
const isReadCode = (code: string) => /_READ$/.test(code) || /_SEARCH$/.test(code)
const ALL_READ = PERMISSIONS_SOPHOS.filter((p) => isReadCode(p.code)).map((p) => p.code)
const AUDIT_CODES = ['AUDIT_LOG_READ', 'AUDIT_LOG_EXPORT', 'LOG_READ', 'LOG_SEARCH', 'LOG_EXPORT']

// Supervision : toutes les consultations + monitoring/santé
const PERMS_MONITOR = Array.from(new Set([...codesByCat('SOPHOS_MONITORING'), 'FIREWALL_STATUS_READ', 'LOG_READ', 'LOG_SEARCH', 'REPORT_READ', 'INTERFACE_READ', 'FIREWALL_RULE_READ', 'VPN_READ']))

// Helpdesk : diagnostic, monitoring, consultation
const PERMS_HELPDESK = Array.from(new Set([...codesByCat('SOPHOS_DIAGNOSTICS'), ...codesByCat('SOPHOS_MONITORING'), 'LOG_READ', 'LOG_SEARCH', 'USER_READ', 'FIREWALL_STATUS_READ', 'VPN_READ', 'VPN_CONNECT', 'VPN_DISCONNECT']))

// Auditeur sécurité : audit + logs + rapports (lecture/export) + lecture seule sécurité
const PERMS_SECURITY_AUDITOR = Array.from(new Set([...AUDIT_CODES, ...codesByCat('SOPHOS_REPORTS'), 'FIREWALL_CONFIG_READ', 'FIREWALL_RULE_READ', 'NAT_RULE_READ', 'IPS_CONFIG_READ', 'ANTIVIRUS_CONFIG_READ', 'WEB_POLICY_READ', 'AUTHENTICATION_CONFIG_READ']))

// Opérateur réseau : interfaces, réseau, routage, SD-WAN, DHCP, DNS, HA (lecture)
const PERMS_NETWORK_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_INTERFACES'), ...codesByCat('SOPHOS_NETWORK'), ...codesByCat('SOPHOS_ROUTING'), ...codesByCat('SOPHOS_SDWAN'), ...codesByCat('SOPHOS_DHCP'), ...codesByCat('SOPHOS_DNS'), 'HA_CONFIG_READ', 'FIREWALL_STATUS_READ']))

// Opérateur règles firewall : firewall rules + NAT + lecture réseau
const PERMS_FIREWALL_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_FIREWALL_RULES'), ...codesByCat('SOPHOS_NAT'), 'FIREWALL_CONFIG_READ', 'NETWORK_READ', 'INTERFACE_READ', 'ZONE_CREATE']))

// Opérateur VPN : VPN + accès distant + certificats (lecture)
const PERMS_VPN_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_VPN'), ...codesByCat('SOPHOS_REMOTE_ACCESS'), 'CERTIFICATE_READ', 'FIREWALL_STATUS_READ']))

// Opérateur Web Protection : web protection + web filtering
const PERMS_WEB_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_WEB_PROTECTION'), ...codesByCat('SOPHOS_WEB_FILTERING'), 'FIREWALL_STATUS_READ']))

// Opérateur sécurité : IPS, antivirus, application control, SSL/TLS, email
const PERMS_SECURITY_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_IPS'), ...codesByCat('SOPHOS_ANTIVIRUS'), ...codesByCat('SOPHOS_APP_CONTROL'), ...codesByCat('SOPHOS_SSL_TLS'), ...codesByCat('SOPHOS_EMAIL_PROTECTION'), 'FIREWALL_STATUS_READ']))

// Opérateur utilisateurs/authentification
const PERMS_AUTH_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_USERS'), ...codesByCat('SOPHOS_GROUPS'), ...codesByCat('SOPHOS_AUTHENTICATION'), 'CERTIFICATE_READ']))

// Opérateur sauvegarde
const PERMS_BACKUP_OPERATOR = Array.from(new Set([...codesByCat('SOPHOS_BACKUP'), ...codesByCat('SOPHOS_CONFIGURATION'), 'FIRMWARE_READ', 'FIREWALL_STATUS_READ']))

// Reporting
const PERMS_REPORTING = Array.from(new Set([...codesByCat('SOPHOS_REPORTS'), 'LOG_READ', 'LOG_SEARCH', 'LOG_EXPORT', 'MONITORING_READ']))

// Administrateur Sophos Central (gestion via Central + supervision)
const PERMS_CENTRAL_ADMIN = Array.from(new Set([...codesByCat('SOPHOS_CENTRAL'), ...codesByCat('SOPHOS_MONITORING'), 'REPORT_READ', 'REPORT_GENERATE', 'FIREWALL_CONFIG_READ', 'FIREWALL_STATUS_READ']))

// ---------------------------------------------------------------------------
// Rôles Sophos Firewall
// ---------------------------------------------------------------------------
export const PROFILS_SOPHOS: ProfilSophos[] = [
  { code: 'SOPHOS_FW_VIEWER', nom: 'Sophos Firewall — Viewer', categorie: 'Consultation', description: 'Consultation en lecture seule du firewall', privilegie: false, permissions: ['*READ'] },
  { code: 'SOPHOS_FW_MONITOR', nom: 'Sophos Firewall — Monitoring', categorie: 'Supervision', description: 'Supervision et monitoring (état, santé, activité)', privilegie: false, permissions: PERMS_MONITOR },
  { code: 'SOPHOS_FW_HELPDESK', nom: 'Sophos Firewall — Helpdesk', categorie: 'Support', description: 'Diagnostic et support de premier niveau', privilegie: false, permissions: PERMS_HELPDESK },
  { code: 'SOPHOS_FW_SECURITY_AUDITOR', nom: 'Sophos Firewall — Auditeur sécurité', categorie: 'Audit', description: 'Audit et consultation des logs et rapports', privilegie: false, permissions: PERMS_SECURITY_AUDITOR },
  { code: 'SOPHOS_FW_NETWORK_OPERATOR', nom: 'Sophos Firewall — Opérateur réseau', categorie: 'Exploitation', description: 'Gestion réseau, interfaces, routage', privilegie: true, permissions: PERMS_NETWORK_OPERATOR },
  { code: 'SOPHOS_FW_FIREWALL_OPERATOR', nom: 'Sophos Firewall — Opérateur règles firewall', categorie: 'Exploitation', description: 'Gestion des règles firewall et NAT', privilegie: true, permissions: PERMS_FIREWALL_OPERATOR },
  { code: 'SOPHOS_FW_VPN_OPERATOR', nom: 'Sophos Firewall — Opérateur VPN', categorie: 'Exploitation', description: 'Gestion des VPN et accès distants', privilegie: true, permissions: PERMS_VPN_OPERATOR },
  { code: 'SOPHOS_FW_WEB_OPERATOR', nom: 'Sophos Firewall — Opérateur Web Protection', categorie: 'Exploitation', description: 'Gestion Web Protection et filtrage Web', privilegie: false, permissions: PERMS_WEB_OPERATOR },
  { code: 'SOPHOS_FW_SECURITY_OPERATOR', nom: 'Sophos Firewall — Opérateur sécurité', categorie: 'Exploitation', description: 'Gestion IPS, antivirus, Application Control, SSL/TLS', privilegie: true, permissions: PERMS_SECURITY_OPERATOR },
  { code: 'SOPHOS_FW_AUTH_OPERATOR', nom: 'Sophos Firewall — Opérateur utilisateurs/auth', categorie: 'Exploitation', description: 'Gestion des utilisateurs, groupes et authentification', privilegie: true, permissions: PERMS_AUTH_OPERATOR },
  { code: 'SOPHOS_FW_BACKUP_OPERATOR', nom: 'Sophos Firewall — Opérateur sauvegarde', categorie: 'Exploitation', description: 'Sauvegarde, restauration et configuration', privilegie: true, permissions: PERMS_BACKUP_OPERATOR },
  { code: 'SOPHOS_FW_REPORTING', nom: 'Sophos Firewall — Reporting', categorie: 'Reporting', description: 'Reporting et statistiques', privilegie: false, permissions: PERMS_REPORTING },
  { code: 'SOPHOS_FW_ADMIN', nom: 'Sophos Firewall — Administrateur', categorie: 'Administration', description: 'Administration complète du firewall', privilegie: true, permissions: ['*ALL'] },
  { code: 'SOPHOS_CENTRAL_ADMIN', nom: 'Sophos Central — Administrateur', categorie: 'Administration', description: 'Administration du firewall depuis Sophos Central', privilegie: true, permissions: PERMS_CENTRAL_ADMIN },
  { code: 'SOPHOS_CENTRAL_SUPER_ADMIN', nom: 'Sophos Central — Super-Administrateur', categorie: 'Administration', description: 'Administration globale (firewall + Sophos Central)', privilegie: true, permissions: ['*ALL'] },
]

function resolveCodes(spec: string[]): string[] {
  if (spec.includes('*ALL')) return PERMISSIONS_SOPHOS.map((p) => p.code)
  if (spec.includes('*READ')) return ALL_READ.slice()
  return Array.from(new Set(spec))
}

// Importe (idempotent) le référentiel Sophos Firewall dans les tables Role / Permission / RolePermission.
export async function importerSophos(prisma: any) {
  // 1) Permissions atomiques
  const permIdByCode = new Map<string, number>()
  for (const p of PERMISSIONS_SOPHOS) {
    // Préfixe SOPHOS_ en base pour éviter toute collision avec GLPI / AD / Nutanix
    // (ex. USER_READ, GROUP_CREATE, ROUTE_READ, VPN_READ existent aussi ailleurs).
    const dbCode = 'SOPHOS_' + p.code
    const rec = await prisma.permission.upsert({
      where: { code: dbCode },
      update: { nom: p.nom, action: p.categorie, niveau: p.niveau },
      create: { code: dbCode, nom: p.nom, action: p.categorie, niveau: p.niveau },
    })
    // Map keyée sur le code court pour que resolveCodes / mappings continuent de matcher.
    permIdByCode.set(p.code, rec.id)
  }

  // 2) Profils (rôles) + associations
  for (const prof of PROFILS_SOPHOS) {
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

  return { permissions: PERMISSIONS_SOPHOS.length, profils: PROFILS_SOPHOS.length }
}
