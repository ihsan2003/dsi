import { prisma } from '@/lib/prisma'

/**
 * Détecte les conflits de séparation des tâches (SoD) pour un bénéficiaire
 * si on lui attribue un rôle donné, en comparant avec ses rôles déjà actifs.
 * Retourne la liste des règles SoD violées (avec le rôle en conflit).
 */
export async function detecterConflitsSoD(beneficiaireId: number, roleCodeCible: string) {
  if (!roleCodeCible) return [] as { code: string; libelle: string; traitement: string; niveauRisque: string; roleEnConflit: string }[]

  // Rôles actifs du bénéficiaire (via habilitations actives liées à un rôle)
  const habilitations = await prisma.habilitation.findMany({
    where: { beneficiaireId, statut: 'ACTIVE', roleId: { not: null } },
  })
  const roleIds = habilitations.map((h) => h.roleId!).filter(Boolean)
  if (roleIds.length === 0) return []

  const rolesActifs = await prisma.role.findMany({ where: { id: { in: roleIds } } })
  const codesActifs = new Set(rolesActifs.map((r) => r.code))

  const regles = await prisma.regleSoD.findMany({ where: { actif: true } })
  const conflits: { code: string; libelle: string; traitement: string; niveauRisque: string; roleEnConflit: string }[] = []

  for (const regle of regles) {
    let roleEnConflit = ''
    if (regle.roleA === roleCodeCible && codesActifs.has(regle.roleB)) roleEnConflit = regle.roleB
    else if (regle.roleB === roleCodeCible && codesActifs.has(regle.roleA)) roleEnConflit = regle.roleA
    if (roleEnConflit) {
      conflits.push({
        code: regle.code,
        libelle: regle.libelle,
        traitement: regle.traitement,
        niveauRisque: regle.niveauRisque,
        roleEnConflit,
      })
    }
  }
  return conflits
}
