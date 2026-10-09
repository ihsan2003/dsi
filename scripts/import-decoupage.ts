// Applique le découpage régional (fichier Excel decoupage) : crée les 12 régions sous DR,
// rattache chaque province à sa région, et supprime le nœud DR-PROV devenu vide.
// Usage : cd nextjs_space && yarn tsx --require dotenv/config ./scripts/import-decoupage.ts
// Additif et idempotent : aucune donnée utilisateur n'est supprimée.

import { prisma } from '../lib/prisma'
import { importerDecoupage, REGIONS, MAPPING_PROVINCE_REGION } from '../lib/decoupage'

async function main() {
  let entite = await prisma.entite.findUnique({ where: { code: 'ORG' } })
  if (!entite) entite = await prisma.entite.findFirst()

  const res = await importerDecoupage(prisma, entite?.id ?? null)
  console.log(
    `Découpage appliqué : ${res.regionsCreees} région(s) créée(s), ${res.regionsMaj} mise(s) à jour ` +
    `(total ${REGIONS.length}) ; ${res.provincesRattachees}/${MAPPING_PROVINCE_REGION.length} province(s) rattachée(s).`,
  )
  if (res.provincesIntrouvables.length) {
    console.warn('Provinces introuvables :', res.provincesIntrouvables.join(', '))
  }
  console.log(res.drProvSupprime ? 'Nœud DR-PROV vide supprimé.' : 'Nœud DR-PROV conservé (non vide ou absent).')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
