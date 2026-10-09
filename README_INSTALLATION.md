# DSI – Gestion des Habilitations
## Guide d'installation en local avec MySQL

Ce document explique comment installer et exécuter l'application **DSI – Gestion des Habilitations** sur votre propre serveur (Windows, Linux ou macOS), avec une base de données **MySQL**.

---

## 1. Prérequis à installer

| Logiciel | Version conseillée | Rôle |
|----------|-------------------|------|
| **Node.js** | 20 LTS (minimum 18.18) | Exécution de l'application |
| **MySQL** | 8.x (ou MariaDB 10.6+) | Base de données |
| **Yarn** | 1.22+ (`npm install -g yarn`) | Gestion des dépendances (npm fonctionne aussi) |

Vérifiez les versions installées :
```bash
node -v
mysql --version
yarn -v
```

---

## 2. Créer la base de données MySQL

Connectez-vous à MySQL (avec un compte administrateur, par exemple `root`) :
```bash
mysql -u root -p
```

Puis exécutez ces commandes SQL pour créer la base et un utilisateur dédié :
```sql
CREATE DATABASE dsi_habilitations CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'dsi_user'@'localhost' IDENTIFIED BY 'VotreMotDePasse';
GRANT ALL PRIVILEGES ON dsi_habilitations.* TO 'dsi_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```
> Remplacez `VotreMotDePasse` par un mot de passe robuste. Notez-le, il sera repris dans le fichier `.env`.

---

## 3. Extraire l'application

Décompressez l'archive fournie (`dsi_habilitations_local.zip`) dans le dossier de votre choix, puis placez-vous dans ce dossier :
```bash
cd dsi_habilitations_local
```

---

## 4. Configurer les variables d'environnement

Copiez le modèle puis éditez-le :
```bash
cp .env.example .env
```

Ouvrez le fichier `.env` et renseignez au minimum :

- **`DATABASE_URL`** : la chaîne de connexion à votre base MySQL, par exemple :
  ```
  DATABASE_URL="mysql://dsi_user:VotreMotDePasse@localhost:3306/dsi_habilitations"
  ```
- **`NEXTAUTH_SECRET`** et **`AUTH_SECRET`** : la même valeur aléatoire pour les deux. Générez-la avec :
  ```bash
  openssl rand -base64 32
  ```
  (Sur Windows sans OpenSSL, utilisez une longue chaîne aléatoire d'au moins 32 caractères.)
- **`NEXTAUTH_URL`** : laissez `http://localhost:3000` en local.
- Les variables **`GLPI_*`** sont facultatives (laissez-les vides si vous n'utilisez pas GLPI).

---

## 5. Installer les dépendances

```bash
yarn install
```
(ou `npm install` si vous préférez npm)

---

## 6. Créer les tables et générer le client de base de données

Ces commandes créent automatiquement toutes les tables dans votre base MySQL à partir du schéma de l'application :
```bash
yarn prisma generate
yarn prisma db push
```

---

## 7. Charger les données initiales (jeu de démonstration)

Cette étape insère la structure organisationnelle (directions, régions, provinces), le référentiel applicatif, les paramètres et les comptes de démonstration :
```bash
yarn prisma db seed
```

---

## 8. Lancer l'application

### Mode production (recommandé pour un usage réel)
```bash
yarn build
yarn start
```

### Mode développement (rechargement automatique)
```bash
yarn dev
```

L'application est ensuite accessible dans un navigateur à l'adresse :
```
http://localhost:3000
```

Pour la rendre accessible depuis d'autres postes du réseau interne, démarrez avec :
```bash
yarn start -H 0.0.0.0 -p 3000
```
les autres postes y accèdent alors via `http://ADRESSE_IP_DU_SERVEUR:3000`.
Dans ce cas, mettez aussi `NEXTAUTH_URL="http://ADRESSE_IP_DU_SERVEUR:3000"` dans le `.env`.

---

## 9. Comptes de démonstration

Après le chargement des données (étape 7), vous pouvez vous connecter avec les comptes suivants (mot de passe : `password123`) :

| Rôle | Email |
|------|-------|
| Administrateur SI | `admin@dsi.ma` |
| RSSI | `rssi@dsi.ma` |
| Responsable hiérarchique | `responsable@dsi.ma` |
| Demandeur | `demandeur@dsi.ma` |

> **Important (sécurité) :** ces comptes servent uniquement à la découverte. En production, changez immédiatement les mots de passe, créez vos vrais comptes et désactivez les comptes de démonstration.

---

## 10. Sauvegarde et restauration de la base

Sauvegarde :
```bash
mysqldump -u dsi_user -p dsi_habilitations > sauvegarde_dsi.sql
```
Restauration :
```bash
mysql -u dsi_user -p dsi_habilitations < sauvegarde_dsi.sql
```

---

## 11. Résolution des problèmes courants

- **`Can't reach database server` / `Access denied`** : vérifiez que MySQL est démarré et que `DATABASE_URL` (utilisateur, mot de passe, port, nom de base) est correct.
- **`P1000 Authentication failed`** : le mot de passe dans `DATABASE_URL` ne correspond pas à celui de l'utilisateur MySQL.
- **Page de connexion qui boucle / erreur de session** : `NEXTAUTH_SECRET` et `AUTH_SECRET` doivent être renseignés (même valeur) et non vides.
- **Le port 3000 est occupé** : lancez sur un autre port, ex. `yarn start -p 3001` (et ajustez `NEXTAUTH_URL`).
- **Après une modification du schéma** : relancez `yarn prisma db push`.

---

## 12. Mettre à jour les données de découpage/organisation

Des scripts d'import sont disponibles dans le dossier `scripts/` (organisation, provinces, découpage régional, applications). Ils se lancent par exemple ainsi :
```bash
yarn tsx --require dotenv/config scripts/import-organisation.ts
```

---

Application développée pour l'Entraide Nationale — Direction des Systèmes d'Information.

## Suivi de tendance, rapport PDF, e-mail au RSSI et automatisation

Le module Réconciliation intègre désormais quatre fonctions complémentaires :

- **Suivi de tendance** : le bouton « Capturer l'état » enregistre un relevé horodaté des
  écarts. Un graphique affiche ensuite l'évolution du nombre total d'écarts, des écarts
  critiques et des privilèges non déclarés dans le temps. Cette fonction est entièrement
  autonome (base de données uniquement) et fonctionne en local.
- **Rapport PDF** et **Envoi au RSSI** : génèrent une synthèse des écarts (PDF téléchargeable
  ou e-mail). Ces deux fonctions s'appuient sur les services hébergés Abacus.AI
  (conversion HTML→PDF et envoi d'e-mails). En déploiement local autonome, renseignez
  `ABACUSAI_API_KEY` pour les activer ; sinon elles resteront inactives sans impact sur le reste.
- **Automatisation** : le point d'entrée `POST /api/reconciliation/cron` (protégé par l'en-tête
  `x-cron-secret` correspondant à `CRON_SECRET`) calcule la réconciliation, enregistre un relevé
  automatique pour la tendance et renvoie la synthèse. Vous pouvez le déclencher périodiquement
  via un planificateur (cron système, tâche planifiée Windows, etc.).
