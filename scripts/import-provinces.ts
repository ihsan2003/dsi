// Import idempotent des provinces / prefectures (fichier Excel delegation) dans la table
// des unites organisationnelles, rattachees au noeud DR-PROV de l'organigramme.
// Usage : cd nextjs_space && yarn tsx --require dotenv/config ./scripts/import-provinces.ts
// Purement additif : aucune unite existante n'est supprimee.

import { prisma } from '../lib/prisma'
import { importerProvinces, PROVINCES, CODE_PARENT_PROVINCES } from '../lib/provinces'

async function main() {
  let entite = await prisma.entite.findUnique({ where: { code: 'ORG' } })
  if (!entite) entite = await prisma.entite.findFirst()

  const { crees, maj, parentTrouve } = await importerProvinces(prisma, entite?.id ?? null)
  if (!parentTrouve) {
    console.warn(`Attention : parent ${CODE_PARENT_PROVINCES} introuvable ; provinces creees a la racine.`)
  }
  console.log(`Provinces importees : ${crees} creee(s), ${maj} mise(s) a jour (total attendu ${PROVINCES.length}).`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
