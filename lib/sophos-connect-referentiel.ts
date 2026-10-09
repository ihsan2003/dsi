// Référentiel Sophos Connect (client VPN : IPsec + SSL VPN) adapté au SI de la DSI (Entraide Nationale)
// Rôles Sophos Connect, permissions atomiques (avec niveau de privilège) et associations rôle→permissions.
// Intégré au modèle RBAC existant (Role, Permission, RolePermission).
// Niveaux : NORMAL < ELEVE < TRES_ELEVE < CRITIQUE

export type NiveauPrivilege = 'NORMAL' | 'ELEVE' | 'TRES_ELEVE' | 'CRITIQUE'

export interface PermissionSophosConnect {
  code: string
  nom: string
  categorie: string // stocké dans Permission.action (module Sophos Connect : SOPHOS_CONNECT_CLIENT, SOPHOS_CONNECT_IPSEC, ...)
  niveau: NiveauPrivilege
}

export interface ProfilSophosConnect {
  code: string
  nom: string
  categorie: string
  description: string
  privilegie: boolean
  permissions: string[] // codes atomiques, ou '*ALL' / '*READ'
}

// ---------------------------------------------------------------------------
// Permissions atomiques (19 catégories)
// ---------------------------------------------------------------------------
export const PERMISSIONS_SOPHOS_CONNECT: PermissionSophosConnect[] = [
  // 1 — Client Sophos Connect (SOPHOS_CONNECT_CLIENT)
  { code: 'CONNECT_CLIENT_VIEW', nom: 'Consulter les informations du client', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'NORMAL' },
  { code: 'CONNECT_CLIENT_DOWNLOAD', nom: "Télécharger l'installateur", categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'NORMAL' },
  { code: 'CONNECT_CLIENT_INSTALL', nom: 'Installer le client', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'NORMAL' },
  { code: 'CONNECT_CLIENT_UPDATE', nom: 'Mettre à jour le client', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'NORMAL' },
  { code: 'CONNECT_CLIENT_UNINSTALL', nom: 'Désinstaller le client', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'ELEVE' },
  { code: 'CONNECT_CLIENT_CONFIGURE', nom: 'Configurer le client', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'ELEVE' },
  { code: 'CONNECT_CLIENT_RESET', nom: 'Réinitialiser la configuration', categorie: 'SOPHOS_CONNECT_CLIENT', niveau: 'ELEVE' },

  // 2 — Profils de connexion (SOPHOS_CONNECT_PROFILE)
  { code: 'VPN_PROFILE_READ', nom: 'Consulter un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'NORMAL' },
  { code: 'VPN_PROFILE_CREATE', nom: 'Créer un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_UPDATE', nom: 'Modifier un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_DELETE', nom: 'Supprimer un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'TRES_ELEVE' },
  { code: 'VPN_PROFILE_ENABLE', nom: 'Activer un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_DISABLE', nom: 'Désactiver un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_EXPORT', nom: 'Exporter le profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_IMPORT', nom: 'Importer un profil', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },
  { code: 'VPN_PROFILE_ASSIGN', nom: 'Affecter un profil à des utilisateurs', categorie: 'SOPHOS_CONNECT_PROFILE', niveau: 'ELEVE' },

  // 3 — IPsec VPN (SOPHOS_CONNECT_IPSEC)
  { code: 'IPSEC_REMOTE_READ', nom: 'Consulter la configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'NORMAL' },
  { code: 'IPSEC_REMOTE_CREATE', nom: 'Créer une configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_UPDATE', nom: 'Modifier une configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_DELETE', nom: 'Supprimer une configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'TRES_ELEVE' },
  { code: 'IPSEC_REMOTE_ENABLE', nom: 'Activer une configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_DISABLE', nom: 'Désactiver une configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_EXPORT', nom: 'Exporter la configuration IPsec', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_USER_ASSIGN', nom: 'Affecter des utilisateurs (IPsec)', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_IP_ASSIGN', nom: 'Affecter une IP (IPsec)', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'ELEVE' },
  { code: 'IPSEC_REMOTE_POLICY_ASSIGN', nom: 'Affecter une politique (IPsec)', categorie: 'SOPHOS_CONNECT_IPSEC', niveau: 'TRES_ELEVE' },

  // 4 — SSL VPN (SOPHOS_CONNECT_SSLVPN)
  { code: 'SSLVPN_READ', nom: 'Consulter la configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'NORMAL' },
  { code: 'SSLVPN_CREATE', nom: 'Créer une configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_UPDATE', nom: 'Modifier une configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_DELETE', nom: 'Supprimer une configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'TRES_ELEVE' },
  { code: 'SSLVPN_ENABLE', nom: 'Activer une configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_DISABLE', nom: 'Désactiver une configuration SSL VPN', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_USER_ASSIGN', nom: 'Affecter des utilisateurs (SSL VPN)', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_GROUP_ASSIGN', nom: 'Affecter des groupes (SSL VPN)', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_PROFILE_ASSIGN', nom: 'Affecter des profils (SSL VPN)', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_CONFIG_EXPORT', nom: 'Exporter la configuration (SSL VPN)', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },
  { code: 'SSLVPN_CONFIG_IMPORT', nom: 'Importer la configuration (SSL VPN)', categorie: 'SOPHOS_CONNECT_SSLVPN', niveau: 'ELEVE' },

  // 5 — Utilisateurs VPN (SOPHOS_CONNECT_USER)
  { code: 'VPN_USER_READ', nom: 'Consulter les utilisateurs VPN', categorie: 'SOPHOS_CONNECT_USER', niveau: 'NORMAL' },
  { code: 'VPN_USER_CREATE', nom: 'Créer un utilisateur VPN', categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_UPDATE', nom: 'Modifier un utilisateur VPN', categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_DELETE', nom: 'Supprimer un utilisateur VPN', categorie: 'SOPHOS_CONNECT_USER', niveau: 'TRES_ELEVE' },
  { code: 'VPN_USER_ENABLE', nom: "Autoriser l'accès VPN", categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_DISABLE', nom: "Bloquer l'accès VPN", categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_ASSIGN_PROFILE', nom: 'Affecter un profil à un utilisateur', categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_ASSIGN_IP', nom: 'Affecter une IP à un utilisateur', categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },
  { code: 'VPN_USER_REMOVE_IP', nom: 'Retirer une IP à un utilisateur', categorie: 'SOPHOS_CONNECT_USER', niveau: 'ELEVE' },

  // 6 — Groupes VPN (SOPHOS_CONNECT_GROUP)
  { code: 'VPN_GROUP_READ', nom: 'Consulter les groupes VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'NORMAL' },
  { code: 'VPN_GROUP_CREATE', nom: 'Créer un groupe VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'ELEVE' },
  { code: 'VPN_GROUP_UPDATE', nom: 'Modifier un groupe VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'ELEVE' },
  { code: 'VPN_GROUP_DELETE', nom: 'Supprimer un groupe VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'TRES_ELEVE' },
  { code: 'VPN_GROUP_MEMBER_ADD', nom: 'Ajouter un membre au groupe VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'ELEVE' },
  { code: 'VPN_GROUP_MEMBER_REMOVE', nom: 'Retirer un membre du groupe VPN', categorie: 'SOPHOS_CONNECT_GROUP', niveau: 'ELEVE' },

  // 7 — Authentification (SOPHOS_CONNECT_AUTH)
  { code: 'VPN_AUTH_READ', nom: "Consulter la configuration d'authentification", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'NORMAL' },
  { code: 'VPN_AUTH_UPDATE', nom: "Modifier l'authentification VPN", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'AD_AUTH_CONFIGURE', nom: "Configurer l'authentification AD", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'LDAP_AUTH_CONFIGURE', nom: "Configurer l'authentification LDAP", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'RADIUS_AUTH_CONFIGURE', nom: "Configurer l'authentification RADIUS", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'MFA_CONFIGURE', nom: 'Configurer le MFA', categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'CERT_AUTH_CONFIGURE', nom: "Configurer l'authentification par certificat", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'SSO_CONFIGURE', nom: 'Configurer le SSO', categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },
  { code: 'AUTH_POLICY_ASSIGN', nom: "Affecter une politique d'authentification", categorie: 'SOPHOS_CONNECT_AUTH', niveau: 'TRES_ELEVE' },

  // 8 — Certificats (SOPHOS_CONNECT_CERT)
  { code: 'VPN_CERT_READ', nom: 'Consulter les certificats', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'NORMAL' },
  { code: 'VPN_CERT_IMPORT', nom: 'Importer un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'ELEVE' },
  { code: 'VPN_CERT_CREATE', nom: 'Créer un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'ELEVE' },
  { code: 'VPN_CERT_UPDATE', nom: 'Modifier un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'ELEVE' },
  { code: 'VPN_CERT_DELETE', nom: 'Supprimer un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'TRES_ELEVE' },
  { code: 'VPN_CERT_ASSIGN', nom: 'Affecter un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'ELEVE' },
  { code: 'VPN_CERT_RENEW', nom: 'Renouveler un certificat', categorie: 'SOPHOS_CONNECT_CERT', niveau: 'ELEVE' },

  // 9 — Réseaux autorisés (SOPHOS_CONNECT_NETWORK)
  { code: 'VPN_NETWORK_READ', nom: 'Consulter les réseaux accessibles', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'NORMAL' },
  { code: 'VPN_NETWORK_ADD', nom: 'Ajouter un réseau accessible', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'ELEVE' },
  { code: 'VPN_NETWORK_UPDATE', nom: 'Modifier un réseau accessible', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'ELEVE' },
  { code: 'VPN_NETWORK_DELETE', nom: 'Supprimer un réseau accessible', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'TRES_ELEVE' },
  { code: 'VPN_NETWORK_ASSIGN', nom: 'Affecter un réseau à un profil', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'ELEVE' },
  { code: 'VPN_NETWORK_RESTRICT', nom: "Restreindre l'accès réseau", categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'ELEVE' },
  { code: 'VPN_NETWORK_ALL_ACCESS', nom: 'Autoriser tous les réseaux internes', categorie: 'SOPHOS_CONNECT_NETWORK', niveau: 'CRITIQUE' },

  // 10 — Adresses IP (SOPHOS_CONNECT_IP)
  { code: 'VPN_IP_POOL_READ', nom: "Consulter le pool d'adresses", categorie: 'SOPHOS_CONNECT_IP', niveau: 'NORMAL' },
  { code: 'VPN_IP_POOL_CREATE', nom: "Créer un pool d'adresses", categorie: 'SOPHOS_CONNECT_IP', niveau: 'ELEVE' },
  { code: 'VPN_IP_POOL_UPDATE', nom: "Modifier un pool d'adresses", categorie: 'SOPHOS_CONNECT_IP', niveau: 'ELEVE' },
  { code: 'VPN_IP_POOL_DELETE', nom: "Supprimer un pool d'adresses", categorie: 'SOPHOS_CONNECT_IP', niveau: 'TRES_ELEVE' },
  { code: 'VPN_STATIC_IP_ASSIGN', nom: 'Affecter une IP statique', categorie: 'SOPHOS_CONNECT_IP', niveau: 'ELEVE' },
  { code: 'VPN_STATIC_IP_REMOVE', nom: 'Retirer une IP statique', categorie: 'SOPHOS_CONNECT_IP', niveau: 'ELEVE' },

  // 11 — DNS (SOPHOS_CONNECT_DNS)
  { code: 'VPN_DNS_READ', nom: 'Consulter la configuration DNS', categorie: 'SOPHOS_CONNECT_DNS', niveau: 'NORMAL' },
  { code: 'VPN_DNS_UPDATE', nom: 'Modifier le DNS', categorie: 'SOPHOS_CONNECT_DNS', niveau: 'ELEVE' },
  { code: 'VPN_DNS_SUFFIX_UPDATE', nom: 'Modifier le suffixe DNS', categorie: 'SOPHOS_CONNECT_DNS', niveau: 'ELEVE' },

  // 12 — Paramètres de connexion & sécurité (SOPHOS_CONNECT_SETTINGS)
  { code: 'VPN_AUTOCONNECT_ENABLE', nom: 'Activer la connexion automatique', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_AUTOCONNECT_DISABLE', nom: 'Désactiver la connexion automatique', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_DEFAULT_GATEWAY_ENABLE', nom: 'Faire passer tout le trafic par le VPN', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'TRES_ELEVE' },
  { code: 'VPN_DEFAULT_GATEWAY_DISABLE', nom: 'Désactiver la passerelle par défaut VPN', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_SAVE_CREDENTIAL_ENABLE', nom: "Autoriser l'enregistrement des identifiants", categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'TRES_ELEVE' },
  { code: 'VPN_SAVE_CREDENTIAL_DISABLE', nom: "Interdire l'enregistrement des identifiants", categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_MFA_ENABLE', nom: 'Activer le MFA', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_MFA_DISABLE', nom: 'Désactiver le MFA', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'CRITIQUE' },
  { code: 'VPN_SECURITY_HEARTBEAT_ENABLE', nom: 'Activer Security Heartbeat', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_SECURITY_HEARTBEAT_DISABLE', nom: 'Désactiver Security Heartbeat', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'TRES_ELEVE' },
  { code: 'VPN_AD_LOGON_ENABLE', nom: 'Activer AD Logon', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_AD_LOGON_DISABLE', nom: 'Désactiver AD Logon', categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_IDLE_TIMEOUT_UPDATE', nom: "Modifier le timeout d'inactivité", categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },
  { code: 'VPN_DNS_ASSIGN_ENABLE', nom: "Activer l'attribution DNS", categorie: 'SOPHOS_CONNECT_SETTINGS', niveau: 'ELEVE' },

  // 13 — Provisioning (SOPHOS_CONNECT_PROVISIONING)
  { code: 'PROVISIONING_READ', nom: 'Consulter le provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'NORMAL' },
  { code: 'PROVISIONING_CREATE', nom: 'Créer un fichier de provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'ELEVE' },
  { code: 'PROVISIONING_UPDATE', nom: 'Modifier le provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'ELEVE' },
  { code: 'PROVISIONING_DELETE', nom: 'Supprimer le provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'TRES_ELEVE' },
  { code: 'PROVISIONING_EXPORT', nom: 'Exporter le provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'ELEVE' },
  { code: 'PROVISIONING_IMPORT', nom: 'Importer le provisioning', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'ELEVE' },
  { code: 'PROVISIONING_ASSIGN', nom: 'Affecter le provisioning aux utilisateurs', categorie: 'SOPHOS_CONNECT_PROVISIONING', niveau: 'ELEVE' },

  // 14 — Portail VPN (SOPHOS_CONNECT_PORTAL)
  { code: 'VPN_PORTAL_READ', nom: "Consulter l'accès au portail VPN", categorie: 'SOPHOS_CONNECT_PORTAL', niveau: 'NORMAL' },
  { code: 'VPN_PORTAL_ACCESS', nom: 'Accéder au User Portal', categorie: 'SOPHOS_CONNECT_PORTAL', niveau: 'NORMAL' },
  { code: 'VPN_PORTAL_CONFIGURE', nom: 'Configurer le portail VPN', categorie: 'SOPHOS_CONNECT_PORTAL', niveau: 'ELEVE' },

  // 15 — Monitoring (SOPHOS_CONNECT_MONITORING)
  { code: 'VPN_SESSION_READ', nom: 'Voir les sessions VPN', categorie: 'SOPHOS_CONNECT_MONITORING', niveau: 'NORMAL' },
  { code: 'VPN_SESSION_SEARCH', nom: 'Rechercher les sessions VPN', categorie: 'SOPHOS_CONNECT_MONITORING', niveau: 'NORMAL' },
  { code: 'VPN_SESSION_DISCONNECT', nom: 'Déconnecter une session VPN', categorie: 'SOPHOS_CONNECT_MONITORING', niveau: 'ELEVE' },
  { code: 'VPN_STATUS_READ', nom: "Consulter l'état VPN", categorie: 'SOPHOS_CONNECT_MONITORING', niveau: 'NORMAL' },

  // 16 — Logs (SOPHOS_CONNECT_LOGS)
  { code: 'VPN_LOG_READ', nom: 'Consulter les logs VPN', categorie: 'SOPHOS_CONNECT_LOGS', niveau: 'NORMAL' },
  { code: 'VPN_LOG_SEARCH', nom: 'Rechercher les logs VPN', categorie: 'SOPHOS_CONNECT_LOGS', niveau: 'NORMAL' },
  { code: 'VPN_LOG_EXPORT', nom: 'Exporter les logs VPN', categorie: 'SOPHOS_CONNECT_LOGS', niveau: 'ELEVE' },

  // 17 — Audit (SOPHOS_CONNECT_AUDIT)
  { code: 'VPN_AUDIT_READ', nom: "Consulter l'audit VPN", categorie: 'SOPHOS_CONNECT_AUDIT', niveau: 'NORMAL' },
  { code: 'VPN_AUDIT_EXPORT', nom: "Exporter l'audit VPN", categorie: 'SOPHOS_CONNECT_AUDIT', niveau: 'ELEVE' },

  // 18 — Reporting (SOPHOS_CONNECT_REPORTING)
  { code: 'VPN_REPORT_READ', nom: 'Consulter les rapports VPN', categorie: 'SOPHOS_CONNECT_REPORTING', niveau: 'NORMAL' },
  { code: 'VPN_REPORT_GENERATE', nom: 'Générer des rapports VPN', categorie: 'SOPHOS_CONNECT_REPORTING', niveau: 'ELEVE' },
  { code: 'VPN_REPORT_EXPORT', nom: 'Exporter les rapports VPN', categorie: 'SOPHOS_CONNECT_REPORTING', niveau: 'ELEVE' },

  // 19 — Administration (SOPHOS_CONNECT_ADMINISTRATION)
  { code: 'ADMIN_SETTINGS_READ', nom: 'Consulter les paramètres généraux', categorie: 'SOPHOS_CONNECT_ADMINISTRATION', niveau: 'NORMAL' },
  { code: 'ADMIN_SETTINGS_UPDATE', nom: 'Modifier les paramètres généraux', categorie: 'SOPHOS_CONNECT_ADMINISTRATION', niveau: 'TRES_ELEVE' },
]

// ---------------------------------------------------------------------------
// Regroupements de permissions par catégorie (helpers de mapping)
// ---------------------------------------------------------------------------
const codesByCat = (cat: string) => PERMISSIONS_SOPHOS_CONNECT.filter((p) => p.categorie === cat).map((p) => p.code)
const isReadCode = (code: string) => /_READ$/.test(code) || /_SEARCH$/.test(code) || /_VIEW$/.test(code)
const ALL_READ = PERMISSIONS_SOPHOS_CONNECT.filter((p) => isReadCode(p.code)).map((p) => p.code)
const AUDIT_CODES = ['VPN_AUDIT_READ', 'VPN_AUDIT_EXPORT', 'VPN_LOG_READ', 'VPN_LOG_SEARCH', 'VPN_LOG_EXPORT']

// Utilisateur final Sophos Connect : usage du client, import de son profil, portail, état de sa session
const PERMS_SC_USER = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_CLIENT'),
  'VPN_PROFILE_READ', 'VPN_PROFILE_IMPORT',
  'VPN_PORTAL_READ', 'VPN_PORTAL_ACCESS',
  'VPN_STATUS_READ', 'VPN_SESSION_READ',
]))

// Supervision VPN : monitoring, état, logs (lecture), rapports (lecture)
const PERMS_SC_MONITOR = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_MONITORING'),
  'VPN_LOG_READ', 'VPN_LOG_SEARCH', 'VPN_REPORT_READ', 'VPN_STATUS_READ',
]))

// Support utilisateurs VPN : diagnostic, sessions, activation/blocage d'accès, IP
const PERMS_SC_HELPDESK = Array.from(new Set([
  'CONNECT_CLIENT_VIEW', 'CONNECT_CLIENT_CONFIGURE', 'CONNECT_CLIENT_RESET',
  'VPN_PROFILE_READ',
  'VPN_USER_READ', 'VPN_USER_ENABLE', 'VPN_USER_DISABLE', 'VPN_USER_ASSIGN_IP', 'VPN_USER_REMOVE_IP',
  'VPN_SESSION_READ', 'VPN_SESSION_SEARCH', 'VPN_SESSION_DISCONNECT', 'VPN_STATUS_READ',
  'VPN_LOG_READ', 'VPN_LOG_SEARCH',
]))

// Exploitation VPN : gestion opérationnelle transverse (profils, IPsec, SSL VPN, users, groupes, IP, DNS, provisioning, sessions)
const PERMS_SC_VPN_OPERATOR = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_CLIENT'),
  ...codesByCat('SOPHOS_CONNECT_PROFILE'),
  ...codesByCat('SOPHOS_CONNECT_IPSEC'),
  ...codesByCat('SOPHOS_CONNECT_SSLVPN'),
  ...codesByCat('SOPHOS_CONNECT_USER'),
  ...codesByCat('SOPHOS_CONNECT_GROUP'),
  ...codesByCat('SOPHOS_CONNECT_IP'),
  ...codesByCat('SOPHOS_CONNECT_DNS'),
  ...codesByCat('SOPHOS_CONNECT_PROVISIONING'),
  ...codesByCat('SOPHOS_CONNECT_MONITORING'),
  ...codesByCat('SOPHOS_CONNECT_PORTAL'),
  'VPN_NETWORK_READ', 'VPN_NETWORK_ASSIGN', 'VPN_NETWORK_RESTRICT',
  'VPN_CERT_READ', 'VPN_LOG_READ', 'VPN_LOG_SEARCH',
]))

// Administration IPsec : configuration IPsec complète + éléments liés (lecture)
const PERMS_SC_IPSEC_ADMIN = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_IPSEC'),
  ...codesByCat('SOPHOS_CONNECT_IP'),
  'VPN_PROFILE_READ', 'VPN_USER_READ', 'VPN_CERT_READ',
  'VPN_NETWORK_READ', 'VPN_NETWORK_ASSIGN', 'VPN_DNS_READ',
]))

// Administration SSL VPN : configuration SSL VPN complète + éléments liés (lecture)
const PERMS_SC_SSLVPN_ADMIN = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_SSLVPN'),
  ...codesByCat('SOPHOS_CONNECT_PROFILE'),
  'VPN_USER_READ', 'VPN_GROUP_READ', 'VPN_CERT_READ',
  'VPN_IP_POOL_READ', 'VPN_NETWORK_READ', 'VPN_NETWORK_ASSIGN', 'VPN_DNS_READ',
]))

// Sécurité VPN : paramètres de sécurité (MFA, heartbeat, gateway, credentials, AD logon) + audit (lecture)
const PERMS_SC_VPN_SECURITY_ADMIN = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_SETTINGS'),
  'VPN_AUTH_READ', 'VPN_CERT_READ',
  'VPN_AUDIT_READ', 'VPN_AUDIT_EXPORT', 'VPN_LOG_READ', 'VPN_LOG_SEARCH',
  'VPN_NETWORK_READ', 'VPN_NETWORK_RESTRICT',
]))

// Administration authentification : AD/LDAP/RADIUS/MFA/SSO/certificats + users/groupes
const PERMS_SC_VPN_AUTH_ADMIN = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_AUTH'),
  ...codesByCat('SOPHOS_CONNECT_CERT'),
  ...codesByCat('SOPHOS_CONNECT_USER'),
  ...codesByCat('SOPHOS_CONNECT_GROUP'),
]))

// Administration réseaux VPN : réseaux autorisés, IP, DNS, profils (lecture)
const PERMS_SC_VPN_NETWORK_ADMIN = Array.from(new Set([
  ...codesByCat('SOPHOS_CONNECT_NETWORK'),
  ...codesByCat('SOPHOS_CONNECT_IP'),
  ...codesByCat('SOPHOS_CONNECT_DNS'),
  'VPN_PROFILE_READ', 'VPN_PROFILE_ASSIGN', 'VPN_USER_READ',
]))

// Audit VPN : audit + logs + rapports (lecture/export) + monitoring (lecture)
const PERMS_SC_VPN_AUDITOR = Array.from(new Set([
  ...AUDIT_CODES,
  ...codesByCat('SOPHOS_CONNECT_REPORTING'),
  'VPN_SESSION_READ', 'VPN_SESSION_SEARCH', 'VPN_STATUS_READ',
  'VPN_AUTH_READ', 'VPN_NETWORK_READ', 'VPN_USER_READ',
]))

// ---------------------------------------------------------------------------
// Rôles Sophos Connect
// ---------------------------------------------------------------------------
export const PROFILS_SOPHOS_CONNECT: ProfilSophosConnect[] = [
  { code: 'SC_USER', nom: 'Sophos Connect — Utilisateur', categorie: 'Utilisateur', description: 'Utilisateur final : installe et utilise le client Sophos Connect', privilegie: false, permissions: PERMS_SC_USER },
  { code: 'SC_VIEWER', nom: 'Sophos Connect — Consultation', categorie: 'Consultation', description: 'Consultation en lecture seule des configurations VPN', privilegie: false, permissions: ['*READ'] },
  { code: 'SC_MONITOR', nom: 'Sophos Connect — Supervision VPN', categorie: 'Supervision', description: 'Supervision des connexions et de l’état VPN', privilegie: false, permissions: PERMS_SC_MONITOR },
  { code: 'SC_HELPDESK', nom: 'Sophos Connect — Support utilisateurs VPN', categorie: 'Support', description: 'Support de premier niveau aux utilisateurs VPN', privilegie: false, permissions: PERMS_SC_HELPDESK },
  { code: 'SC_VPN_OPERATOR', nom: 'Sophos Connect — Exploitation VPN', categorie: 'Exploitation', description: 'Exploitation opérationnelle des VPN (profils, users, IPsec, SSL VPN)', privilegie: true, permissions: PERMS_SC_VPN_OPERATOR },
  { code: 'SC_IPSEC_ADMIN', nom: 'Sophos Connect — Administration IPsec', categorie: 'Administration', description: 'Administration des connexions IPsec', privilegie: true, permissions: PERMS_SC_IPSEC_ADMIN },
  { code: 'SC_SSLVPN_ADMIN', nom: 'Sophos Connect — Administration SSL VPN', categorie: 'Administration', description: 'Administration des connexions SSL VPN', privilegie: true, permissions: PERMS_SC_SSLVPN_ADMIN },
  { code: 'SC_VPN_SECURITY_ADMIN', nom: 'Sophos Connect — Sécurité VPN', categorie: 'Sécurité', description: 'Gestion des paramètres de sécurité VPN (MFA, Heartbeat, passerelle, identifiants)', privilegie: true, permissions: PERMS_SC_VPN_SECURITY_ADMIN },
  { code: 'SC_VPN_AUTH_ADMIN', nom: 'Sophos Connect — Administration authentification', categorie: 'Administration', description: 'Gestion de l’authentification VPN (AD, LDAP, RADIUS, MFA, SSO, certificats)', privilegie: true, permissions: PERMS_SC_VPN_AUTH_ADMIN },
  { code: 'SC_VPN_NETWORK_ADMIN', nom: 'Sophos Connect — Administration réseaux VPN', categorie: 'Administration', description: 'Gestion des réseaux autorisés, pools IP et DNS VPN', privilegie: true, permissions: PERMS_SC_VPN_NETWORK_ADMIN },
  { code: 'SC_VPN_AUDITOR', nom: 'Sophos Connect — Audit VPN', categorie: 'Audit', description: 'Audit et traçabilité des opérations VPN', privilegie: false, permissions: PERMS_SC_VPN_AUDITOR },
  { code: 'SC_VPN_ADMIN', nom: 'Sophos Connect — Administration complète', categorie: 'Administration', description: 'Administration complète de Sophos Connect / VPN', privilegie: true, permissions: ['*ALL'] },
]

function resolveCodes(spec: string[]): string[] {
  if (spec.includes('*ALL')) return PERMISSIONS_SOPHOS_CONNECT.map((p) => p.code)
  if (spec.includes('*READ')) return ALL_READ.slice()
  return Array.from(new Set(spec))
}

// Importe (idempotent) le référentiel Sophos Connect dans les tables Role / Permission / RolePermission.
export async function importerSophosConnect(prisma: any) {
  // 1) Permissions atomiques
  const permIdByCode = new Map<string, number>()
  for (const p of PERMISSIONS_SOPHOS_CONNECT) {
    // Préfixe SC_ en base pour éviter toute collision avec GLPI / AD / Nutanix / Sophos Firewall
    // (ex. VPN_USER_READ, VPN_PROFILE_READ, IPSEC_REMOTE_READ n'existent pas ailleurs, mais on isole le module).
    const dbCode = 'SC_' + p.code
    const rec = await prisma.permission.upsert({
      where: { code: dbCode },
      update: { nom: p.nom, action: p.categorie, niveau: p.niveau },
      create: { code: dbCode, nom: p.nom, action: p.categorie, niveau: p.niveau },
    })
    // Map keyée sur le code court pour que resolveCodes / mappings continuent de matcher.
    permIdByCode.set(p.code, rec.id)
  }

  // 2) Profils (rôles) + associations
  for (const prof of PROFILS_SOPHOS_CONNECT) {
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

  return { permissions: PERMISSIONS_SOPHOS_CONNECT.length, profils: PROFILS_SOPHOS_CONNECT.length }
}
