/*
 * Import Organisation / Entités / Unités / Utilisateurs depuis un fichier Excel.
 *
 * Usage (depuis nextjs_space) :
 *   yarn tsx --require dotenv/config scripts/import-organisation.ts <chemin/vers/fichier.xlsx>
 *
 * - Onglets attendus : "Entités", "Unités", "Utilisateurs" (en-têtes techniques en ligne 1, description en ligne 2, données à partir de la ligne 3).
 * - Crée ou met à jour (upsert) sans supprimer de données existantes.
 * - Les liens se font par code (entite_code / parent_code / unite_code) et par email (responsable_email).
 * - Mots de passe chiffrés (bcrypt). Si vide -> "password123".
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as XLSX from 'xlsx'
import * as path from 'path'

const prisma = new PrismaClient()
const hash = (pw: string) => bcrypt.hashSync(pw, 12)

const ROLES = ['DEMANDEUR', 'RESPONSABLE', 'RSSI', 'ADMIN_SI']

function s(v: any): string | undefined {
  if (v === null || v === undefined) return undefined
  const t = String(v).trim()
  return t === '' ? undefined : t
}
function bool(v: any, def = true): boolean {
  const t = s(v)
  if (t === undefined) return def
  return ['true', '1', 'oui', 'yes', 'vrai'].includes(t.toLowerCase())
}

// Lit une feuille en sautant la ligne 1 (en-têtes) reprise comme clés, et la ligne 2 (notes).
function readSheet(wb: XLSX.WorkBook, names: string[]): Record<string, any>[] {
  const sheetName = wb.SheetNames.find((n) => names.map((x) => x.toLowerCase()).includes(n.toLowerCase()))
  if (!sheetName) return []
  const ws = wb.Sheets[sheetName]
  const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, defval: '' })
  if (rows.length < 1) return []
  const headers = rows[0].map((h) => String(h).trim())
  const out: Record<string, any>[] = []
  for (let i = 2; i < rows.length; i++) {
    const r = rows[i]
    const obj: Record<string, any> = {}
    let empty = true
    headers.forEach((h, c) => {
      obj[h] = r[c]
      if (s(r[c]) !== undefined) empty = false
    })
    if (!empty) out.push(obj)
  }
  return out
}

async function main() {
  const file = process.argv[2]
  if (!file) {
    console.error('\u274c Veuillez indiquer le chemin du fichier Excel.\n   Exemple : yarn tsx --require dotenv/config scripts/import-organisation.ts ./Import_Organisation_Entites_Utilisateurs.xlsx')
    process.exit(1)
  }
  const abs = path.resolve(file)
  console.log(`\ud83d\udcc4 Lecture du fichier : ${abs}`)
  const wb = XLSX.readFile(abs)

  const entites = readSheet(wb, ['Entités', 'Entites'])
  const unites = readSheet(wb, ['Unités', 'Unites'])
  const utilisateurs = readSheet(wb, ['Utilisateurs'])
  const systemes = readSheet(wb, ['Systèmes', 'Systemes'])
  const applications = readSheet(wb, ['Applications'])
  const basesDeDonnees = readSheet(wb, ['Bases de données', 'Bases de donnees', 'BasesDeDonnees'])
  const ressources = readSheet(wb, ['Ressources'])
  const roles = readSheet(wb, ['Rôles', 'Roles'])
  const permissions = readSheet(wb, ['Permissions'])
  const rolesPermissions = readSheet(wb, ['Rôles-Permissions', 'Roles-Permissions', 'RolesPermissions'])

  console.log(`   ${entites.length} entité(s), ${unites.length} unité(s), ${utilisateurs.length} utilisateur(s) détecté(s).`)
  console.log(`   ${systemes.length} système(s), ${applications.length} application(s), ${basesDeDonnees.length} base(s), ${ressources.length} ressource(s).`)
  console.log(`   ${roles.length} rôle(s), ${permissions.length} permission(s), ${rolesPermissions.length} lien(s) rôle-permission.`)

  const stats = { entites: 0, unites: 0, users: 0, systemes: 0, applications: 0, bases: 0, ressources: 0, roles: 0, permissions: 0, rolesPermissions: 0, warnings: [] as string[] }

  // ---------- 1. Entités ----------
  const entiteIdByCode = new Map<string, number>()
  for (const e of entites) {
    const code = s(e.code)
    const nom = s(e.nom)
    if (!code || !nom) { stats.warnings.push(`Entité ignorée (code ou nom manquant) : ${JSON.stringify(e)}`); continue }
    const rec = await prisma.entite.upsert({
      where: { code },
      update: { nom, description: s(e.description), type: s(e.type) || 'ENTITE' },
      create: { code, nom, description: s(e.description), type: s(e.type) || 'ENTITE' },
    })
    entiteIdByCode.set(code, rec.id)
    stats.entites++
  }
  // charge les entités existantes pour résoudre des codes non présents dans le fichier
  for (const ex of await prisma.entite.findMany()) entiteIdByCode.set(ex.code, ex.id)

  // ---------- 2. Utilisateurs (1re passe : création, sans unite) ----------
  const userIdByEmail = new Map<string, number>()
  for (const u of utilisateurs) {
    const email = s(u.email)?.toLowerCase()
    const name = s(u.name)
    if (!email || !name) { stats.warnings.push(`Utilisateur ignoré (nom ou email manquant) : ${JSON.stringify(u)}`); continue }
    let role = (s(u.role) || 'DEMANDEUR').toUpperCase()
    if (!ROLES.includes(role)) { stats.warnings.push(`Rôle inconnu « ${role} » pour ${email} -> DEMANDEUR appliqué.`); role = 'DEMANDEUR' }
    const pwd = s(u.password) || 'password123'
    const rec = await prisma.user.upsert({
      where: { email },
      update: {
        name, role, structure: s(u.structure), fonction: s(u.fonction), actif: bool(u.actif),
        // le mot de passe n'est mis à jour que s'il est fourni explicitement
        ...(s(u.password) ? { password: hash(pwd) } : {}),
      },
      create: {
        name, email, role, structure: s(u.structure), fonction: s(u.fonction), actif: bool(u.actif),
        password: hash(pwd),
      },
    })
    userIdByEmail.set(email, rec.id)
    stats.users++
  }
  for (const ex of await prisma.user.findMany({ select: { id: true, email: true } })) {
    if (ex.email) userIdByEmail.set(ex.email.toLowerCase(), ex.id)
  }

  // ---------- 3. Unités (1re passe : upsert sans parent) ----------
  const uniteIdByCode = new Map<string, number>()
  for (const un of unites) {
    const code = s(un.code)
    const nom = s(un.nom)
    if (!code || !nom) { stats.warnings.push(`Unité ignorée (code ou nom manquant) : ${JSON.stringify(un)}`); continue }
    const entiteId = s(un.entite_code) ? entiteIdByCode.get(s(un.entite_code)!) : undefined
    if (s(un.entite_code) && !entiteId) stats.warnings.push(`Unité ${code} : entite_code « ${s(un.entite_code)} » introuvable.`)
    const responsableId = s(un.responsable_email) ? userIdByEmail.get(s(un.responsable_email)!.toLowerCase()) : undefined
    if (s(un.responsable_email) && !responsableId) stats.warnings.push(`Unité ${code} : responsable_email « ${s(un.responsable_email)} » introuvable.`)
    const rec = await prisma.uniteOrganisationnelle.upsert({
      where: { code },
      update: { nom, description: s(un.description), entiteId: entiteId ?? undefined, responsableId: responsableId ?? undefined },
      create: { code, nom, description: s(un.description), entiteId: entiteId ?? undefined, responsableId: responsableId ?? undefined },
    })
    uniteIdByCode.set(code, rec.id)
    stats.unites++
  }
  for (const ex of await prisma.uniteOrganisationnelle.findMany({ select: { id: true, code: true } })) {
    uniteIdByCode.set(ex.code, ex.id)
  }

  // ---------- 4. Unités (2e passe : rattachement parent) ----------
  for (const un of unites) {
    const code = s(un.code)
    const parentCode = s(un.parent_code)
    if (!code || !parentCode) continue
    const parentId = uniteIdByCode.get(parentCode)
    if (!parentId) { stats.warnings.push(`Unité ${code} : parent_code « ${parentCode} » introuvable.`); continue }
    if (parentId === uniteIdByCode.get(code)) { stats.warnings.push(`Unité ${code} : parent identique à elle-même, ignoré.`); continue }
    await prisma.uniteOrganisationnelle.update({ where: { code }, data: { parentId } })
  }

  // ---------- 5. Utilisateurs (2e passe : rattachement à l'unité + affectation active) ----------
  for (const u of utilisateurs) {
    const email = s(u.email)?.toLowerCase()
    const uniteCode = s(u.unite_code)
    if (!email || !uniteCode) continue
    const userId = userIdByEmail.get(email)
    const uniteId = uniteCode ? uniteIdByCode.get(uniteCode) : undefined
    if (!userId) continue
    if (uniteCode && !uniteId) { stats.warnings.push(`Utilisateur ${email} : unite_code « ${uniteCode} » introuvable.`); continue }
    const unite = await prisma.uniteOrganisationnelle.findUnique({ where: { id: uniteId! }, include: { entite: true } })
    if (!unite) continue
    // met à jour l'unité courante + structure
    await prisma.user.update({ where: { id: userId }, data: { uniteId: unite.id, structure: s(u.structure) || unite.nom } })
    // gère l'affectation active (une seule active, historique conservé)
    const activeAff = await prisma.affectationUnite.findFirst({ where: { utilisateurId: userId, active: true } })
    if (!activeAff || activeAff.uniteId !== unite.id) {
      if (activeAff) await prisma.affectationUnite.updateMany({ where: { utilisateurId: userId, active: true }, data: { active: false, dateRetrait: new Date() } })
      await prisma.affectationUnite.create({
        data: {
          utilisateurId: userId, uniteId: unite.id, uniteNom: unite.nom, entiteNom: unite.entite?.nom ?? null,
          active: true, affecteParNom: 'Import Excel', motif: 'Import initial',
        },
      })
    }
  }

  // ---------- 6. Systèmes ----------
  const systemeIdByCode = new Map<string, number>()
  for (const sy of systemes) {
    const code = s(sy.code)
    const nom = s(sy.nom)
    if (!code || !nom) { stats.warnings.push(`Système ignoré (code ou nom manquant) : ${JSON.stringify(sy)}`); continue }
    const rec = await prisma.systeme.upsert({
      where: { code },
      update: { nom, type: s(sy.type) || 'SERVEUR', environnement: s(sy.environnement), statut: s(sy.statut) || 'ACTIF', description: s(sy.description), hebergement: s(sy.hebergement) },
      create: { code, nom, type: s(sy.type) || 'SERVEUR', environnement: s(sy.environnement), statut: s(sy.statut) || 'ACTIF', description: s(sy.description), hebergement: s(sy.hebergement) },
    })
    systemeIdByCode.set(code, rec.id)
    stats.systemes++
  }
  for (const ex of await prisma.systeme.findMany({ select: { id: true, code: true } })) systemeIdByCode.set(ex.code, ex.id)

  // ---------- 7. Applications ----------
  const applicationIdByCode = new Map<string, number>()
  for (const ap of applications) {
    const code = s(ap.code)
    const nom = s(ap.nom)
    if (!code || !nom) { stats.warnings.push(`Application ignorée (code ou nom manquant) : ${JSON.stringify(ap)}`); continue }
    const systemeId = s(ap.systeme_code) ? systemeIdByCode.get(s(ap.systeme_code)!) : undefined
    if (s(ap.systeme_code) && !systemeId) stats.warnings.push(`Application ${code} : systeme_code « ${s(ap.systeme_code)} » introuvable.`)
    const proprietaireId = s(ap.proprietaire_email) ? userIdByEmail.get(s(ap.proprietaire_email)!.toLowerCase()) : undefined
    if (s(ap.proprietaire_email) && !proprietaireId) stats.warnings.push(`Application ${code} : proprietaire_email « ${s(ap.proprietaire_email)} » introuvable.`)
    const rec = await prisma.application.upsert({
      where: { code },
      update: { nom, description: s(ap.description), criticite: s(ap.criticite) || 'MOYENNE', statut: s(ap.statut) || 'ACTIF', systemeId: systemeId ?? undefined, proprietaireId: proprietaireId ?? undefined },
      create: { code, nom, description: s(ap.description), criticite: s(ap.criticite) || 'MOYENNE', statut: s(ap.statut) || 'ACTIF', systemeId: systemeId ?? undefined, proprietaireId: proprietaireId ?? undefined },
    })
    applicationIdByCode.set(code, rec.id)
    stats.applications++
  }
  for (const ex of await prisma.application.findMany({ select: { id: true, code: true } })) applicationIdByCode.set(ex.code, ex.id)

  // ---------- 8. Bases de données (pas de code unique : identifiées par le nom) ----------
  for (const bd of basesDeDonnees) {
    const nom = s(bd.nom)
    if (!nom) { stats.warnings.push(`Base de données ignorée (nom manquant) : ${JSON.stringify(bd)}`); continue }
    const systemeId = s(bd.systeme_code) ? systemeIdByCode.get(s(bd.systeme_code)!) : undefined
    if (s(bd.systeme_code) && !systemeId) stats.warnings.push(`Base de données ${nom} : systeme_code « ${s(bd.systeme_code)} » introuvable.`)
    const data = { nom, type: s(bd.type) || 'POSTGRESQL', version: s(bd.version), environnement: s(bd.environnement), criticite: s(bd.criticite) || 'MOYENNE', statut: s(bd.statut) || 'ACTIF', systemeId: systemeId ?? undefined }
    const existing = await prisma.baseDeDonnees.findFirst({ where: { nom } })
    if (existing) await prisma.baseDeDonnees.update({ where: { id: existing.id }, data })
    else await prisma.baseDeDonnees.create({ data })
    stats.bases++
  }

  // ---------- 9. Ressources (pas de code unique : identifiées par application + nom) ----------
  for (const rs of ressources) {
    const appCode = s(rs.application_code)
    const nom = s(rs.nom)
    const type = s(rs.type)
    if (!appCode || !nom || !type) { stats.warnings.push(`Ressource ignorée (application_code, nom ou type manquant) : ${JSON.stringify(rs)}`); continue }
    const applicationId = applicationIdByCode.get(appCode)
    if (!applicationId) { stats.warnings.push(`Ressource ${nom} : application_code « ${appCode} » introuvable, ressource ignorée.`); continue }
    const data = { applicationId, nom, type, environnement: s(rs.environnement), criticite: s(rs.criticite) || 'MOYENNE' }
    const existing = await prisma.ressource.findFirst({ where: { applicationId, nom } })
    if (existing) await prisma.ressource.update({ where: { id: existing.id }, data })
    else await prisma.ressource.create({ data })
    stats.ressources++
  }

  // ---------- 10. Rôles ----------
  const roleIdByCode = new Map<string, number>()
  for (const ro of roles) {
    const code = s(ro.code)
    const nom = s(ro.nom)
    if (!code || !nom) { stats.warnings.push(`Rôle ignoré (code ou nom manquant) : ${JSON.stringify(ro)}`); continue }
    const rec = await prisma.role.upsert({
      where: { code },
      update: { nom, description: s(ro.description), privilegie: bool(ro.privilegie, false), actif: bool(ro.actif, true) },
      create: { code, nom, description: s(ro.description), privilegie: bool(ro.privilegie, false), actif: bool(ro.actif, true) },
    })
    roleIdByCode.set(code, rec.id)
    stats.roles++
  }
  for (const ex of await prisma.role.findMany({ select: { id: true, code: true } })) roleIdByCode.set(ex.code, ex.id)

  // ---------- 11. Permissions ----------
  const permissionIdByCode = new Map<string, number>()
  for (const pe of permissions) {
    const code = s(pe.code)
    const nom = s(pe.nom)
    const action = s(pe.action)
    if (!code || !nom || !action) { stats.warnings.push(`Permission ignorée (code, nom ou action manquant) : ${JSON.stringify(pe)}`); continue }
    const rec = await prisma.permission.upsert({
      where: { code },
      update: { nom, action },
      create: { code, nom, action },
    })
    permissionIdByCode.set(code, rec.id)
    stats.permissions++
  }
  for (const ex of await prisma.permission.findMany({ select: { id: true, code: true } })) permissionIdByCode.set(ex.code, ex.id)

  // ---------- 12. Rôles-Permissions (liaison) ----------
  for (const rp of rolesPermissions) {
    const roleCode = s(rp.role_code)
    const permCode = s(rp.permission_code)
    if (!roleCode || !permCode) { stats.warnings.push(`Lien rôle-permission ignoré (role_code ou permission_code manquant) : ${JSON.stringify(rp)}`); continue }
    const roleId = roleIdByCode.get(roleCode)
    const permissionId = permissionIdByCode.get(permCode)
    if (!roleId) { stats.warnings.push(`Lien rôle-permission : role_code « ${roleCode} » introuvable.`); continue }
    if (!permissionId) { stats.warnings.push(`Lien rôle-permission : permission_code « ${permCode} » introuvable.`); continue }
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId, permissionId } },
      update: {},
      create: { roleId, permissionId },
    })
    stats.rolesPermissions++
  }

  // ---------- Résumé ----------
  console.log('\n\u2705 Import terminé.')
  console.log(`   Entités traitées      : ${stats.entites}`)
  console.log(`   Unités traitées       : ${stats.unites}`)
  console.log(`   Utilisateurs traités  : ${stats.users}`)
  console.log(`   Systèmes traités      : ${stats.systemes}`)
  console.log(`   Applications traitées : ${stats.applications}`)
  console.log(`   Bases de données      : ${stats.bases}`)
  console.log(`   Ressources traitées   : ${stats.ressources}`)
  console.log(`   Rôles traités         : ${stats.roles}`)
  console.log(`   Permissions traitées  : ${stats.permissions}`)
  console.log(`   Liens rôle-permission : ${stats.rolesPermissions}`)
  if (stats.warnings.length) {
    console.log(`\n\u26a0\ufe0f  ${stats.warnings.length} avertissement(s) :`)
    stats.warnings.forEach((w) => console.log('   - ' + w))
  }
}

main()
  .catch((e) => { console.error('\u274c Erreur pendant l\'import :', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
