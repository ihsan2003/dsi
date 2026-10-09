import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Backfill idempotent : pour chaque unite ayant un responsableId sans responsabilite
// active correspondante, ouvre une responsabilite active (historique).
export async function backfillResponsabilites(p: PrismaClient = prisma) {
  const unites = await p.uniteOrganisationnelle.findMany({
    where: { responsableId: { not: null } },
    include: { responsable: { select: { name: true, email: true } } },
  })
  let crees = 0
  for (const u of unites) {
    if (!u.responsableId) continue
    const existante = await p.responsabiliteUnite.findFirst({
      where: { uniteId: u.id, responsableId: u.responsableId, active: true },
    })
    if (existante) continue
    await p.responsabiliteUnite.create({
      data: {
        uniteId: u.id,
        responsableId: u.responsableId,
        uniteNom: u.nom,
        responsableNom: u.responsable?.name || u.responsable?.email || 'Inconnu',
        dateDebut: u.createdAt,
        active: true,
        motif: 'Reprise historique initiale',
      },
    })
    crees++
  }
  return { unitesAvecResponsable: unites.length, responsabilitesCreees: crees }
}

if (require.main === module) {
  backfillResponsabilites()
    .then((r) => { console.log('Backfill responsabilites:', r) })
    .catch((e) => { console.error(e); process.exit(1) })
    .finally(() => prisma.$disconnect())
}
