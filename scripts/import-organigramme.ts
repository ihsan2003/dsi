// Import idempotent de l'organigramme officiel dans la table des unites organisationnelles.
// Usage : cd nextjs_space && yarn tsx --require dotenv/config ./scripts/import-organigramme.ts
// Purement additif : aucune unite existante n'est supprimee ; les unites deja presentes
// (meme code) sont simplement mises a jour (nom, description, hierarchie).

import { prisma } from '../lib/prisma'
import { importerOrganigramme, compterNoeuds } from '../lib/organigramme'

async function main() {
  // Rattache l'organigramme a l'entite principale ORG (ou la premiere disponible, sinon la cree).
  let entite = await prisma.entite.findUnique({ where: { code: 'ORG' } })
  if (!entite) entite = await prisma.entite.findFirst()
  if (!entite) {
    entite = await prisma.entite.create({
      data: { code: 'ORG', nom: 'Organisation', type: 'ENTITE' },
    })
    console.log('Entite ORG creee.')
  }

  const { crees, maj } = await importerOrganigramme(prisma, entite.id)
  console.log(`Organigramme importe : ${crees} unite(s) creee(s), ${maj} mise(s) a jour (total attendu ${compterNoeuds()}).`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
