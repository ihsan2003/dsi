// Découpage régional (fichier Excel « decoupage »).
// Réorganise l'arborescence des unités : chaque province/préfecture est rattachée à sa
// RÉGION, et les 12 régions sont placées sous le nœud « Directions Régionales » (code DR).
// Le nœud intermédiaire « Directions Provinciales/Préfectorales » (DR-PROV), devenu vide,
// est supprimé s'il ne porte ni membre ni affectation ni enfant.
// L'import est idempotent (upsert par code) et ne supprime aucune donnée utilisateur.

import type { PrismaClient } from '@prisma/client'
import { CODE_PARENT_PROVINCES } from './provinces'

export type Region = { code: string; nom: string }
export type MappingProvinceRegion = { province: string; region: string }

// Code du parent des régions dans l'organigramme (voir lib/organigramme.ts).
export const CODE_PARENT_REGIONS = 'DR'

export const REGIONS: Region[] = [
  { code: 'REG-SOUSS-MASSA', nom: 'Souss-Massa' },
  { code: 'REG-CASABLANCA-SETTAT', nom: 'Casablanca - Settat' },
  { code: 'REG-TANGER-TETOUAN-AL-HOCEIMA', nom: 'Tanger-Tétouan-Al Hoceima' },
  { code: 'REG-BENI-MELLAL-KHENIFRA', nom: 'Béni Mellal Khénifra' },
  { code: 'REG-FES-MEKNES', nom: 'Fes-Meknes' },
  { code: 'REG-MARRAKECH-SAFI', nom: 'Marrakech - Safi' },
  { code: 'REG-DAKHLA-OUED-ED-DAHAB', nom: 'Dakhla Oued Ed-Dahab' },
  { code: 'REG-DRAA-TAFILALT', nom: 'Draâ- Tafilalt' },
  { code: 'REG-ORIENTAL', nom: 'Oriental' },
  { code: 'REG-GUELMIM-OUED-NOUN', nom: 'Guelmim- Oued Noun' },
  { code: 'REG-RABAT-SALE-KENITRA', nom: 'Rabat Salé Kénitra' },
  { code: 'REG-LAAYOUNE-SAKIA-EL-HAMRA', nom: 'Laâyoune- Sakia El Hamra' },]

// Rattachement province -> région (codes normalisés, cohérents avec lib/provinces.ts).
export const MAPPING_PROVINCE_REGION: MappingProvinceRegion[] = [
  { province: 'PROV-AGADIR-IDA-OUTANANE', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-CASA-AIN-CHOCK', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-CASA-AIN-SBAA', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-AL-HOCEIMA', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-AZILAL', region: 'REG-BENI-MELLAL-KHENIFRA' },
  { province: 'PROV-CASA-BEN-MSICK', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-BENI-MELLAL', region: 'REG-BENI-MELLAL-KHENIFRA' },
  { province: 'PROV-BEN-SLIMANE', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-BOULEMANE', region: 'REG-FES-MEKNES' },
  { province: 'PROV-CASA-ANFA', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-CHEFCHAOUEN', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-CHICHAOUA', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-OUED-EDDAHAB', region: 'REG-DAKHLA-OUED-ED-DAHAB' },
  { province: 'PROV-EL-HAJEB', region: 'REG-FES-MEKNES' },
  { province: 'PROV-AL-HAOUZ', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-EL-JADIDA', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-EL-KELAA-DES-SRAGHNA', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-ERRACHIDIA', region: 'REG-DRAA-TAFILALT' },
  { province: 'PROV-ESSAOUIRA', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-FES', region: 'REG-FES-MEKNES' },
  { province: 'PROV-FIGUIG', region: 'REG-ORIENTAL' },
  { province: 'PROV-GUELMIM', region: 'REG-GUELMIM-OUED-NOUN' },
  { province: 'PROV-IFRANE', region: 'REG-FES-MEKNES' },
  { province: 'PROV-KENITRA', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-KHEMISSET', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-KHENIFRA', region: 'REG-BENI-MELLAL-KHENIFRA' },
  { province: 'PROV-KHOURIBGA', region: 'REG-BENI-MELLAL-KHENIFRA' },
  { province: 'PROV-LAAYOUNE', region: 'REG-LAAYOUNE-SAKIA-EL-HAMRA' },
  { province: 'PROV-LARACHE', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-MARRAKECH', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-MEKNES', region: 'REG-FES-MEKNES' },
  { province: 'PROV-MOHAMMEDIA', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-NADOR', region: 'REG-ORIENTAL' },
  { province: 'PROV-OUARZAZATE', region: 'REG-DRAA-TAFILALT' },
  { province: 'PROV-OUJDA-ANGAD', region: 'REG-ORIENTAL' },
  { province: 'PROV-RABAT', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-SAFI', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-SALE', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-SETTAT', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-SIDI-KACEM', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-TAN-TAN', region: 'REG-GUELMIM-OUED-NOUN' },
  { province: 'PROV-TANGER-ASSILAH', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-TAOUNATE', region: 'REG-FES-MEKNES' },
  { province: 'PROV-TAROUDANT', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-TATA', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-TAZA', region: 'REG-FES-MEKNES' },
  { province: 'PROV-SKHIRATE-TEMARA', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-TETOUAN', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-TIZNIT', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-ASSA-ZAG', region: 'REG-GUELMIM-OUED-NOUN' },
  { province: 'PROV-ES-SEMARA', region: 'REG-LAAYOUNE-SAKIA-EL-HAMRA' },
  { province: 'PROV-BOUJDOUR', region: 'REG-LAAYOUNE-SAKIA-EL-HAMRA' },
  { province: 'PROV-JERADA', region: 'REG-ORIENTAL' },
  { province: 'PROV-TAOURIRT', region: 'REG-ORIENTAL' },
  { province: 'PROV-INEZGANE-AIT-MELLOUL', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-CHTOUKA-AIT-BAHA', region: 'REG-SOUSS-MASSA' },
  { province: 'PROV-ZAGORA', region: 'REG-DRAA-TAFILALT' },
  { province: 'PROV-FAHS-ANJRA', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-MOULAY-YACOUB', region: 'REG-FES-MEKNES' },
  { province: 'PROV-SEFROU', region: 'REG-FES-MEKNES' },
  { province: 'PROV-MDIQ-FNIDEQ', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-BERKANE', region: 'REG-ORIENTAL' },
  { province: 'PROV-CASA-SIDI-BERNOUSSI', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-MEDIOUNA', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-CASA-MOULAY-RACHID', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-NOUACER', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-CASA-HAY-HASSANI', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-CASA-AL-FIDA-MERS-SULTAN', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-GUERCIF', region: 'REG-ORIENTAL' },
  { province: 'PROV-AOUSSERD', region: 'REG-DAKHLA-OUED-ED-DAHAB' },
  { province: 'PROV-SIDI-BENNOUR', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-RHAMNA', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-SIDI-SLIMANE', region: 'REG-RABAT-SALE-KENITRA' },
  { province: 'PROV-MIDELT', region: 'REG-DRAA-TAFILALT' },
  { province: 'PROV-FQUIH-BEN-SALEH', region: 'REG-BENI-MELLAL-KHENIFRA' },
  { province: 'PROV-TARFAYA', region: 'REG-LAAYOUNE-SAKIA-EL-HAMRA' },
  { province: 'PROV-DRIOUCH', region: 'REG-ORIENTAL' },
  { province: 'PROV-TINGHIR', region: 'REG-DRAA-TAFILALT' },
  { province: 'PROV-YOUSSOUFIA', region: 'REG-MARRAKECH-SAFI' },
  { province: 'PROV-BERCHID', region: 'REG-CASABLANCA-SETTAT' },
  { province: 'PROV-OUEZZANE', region: 'REG-TANGER-TETOUAN-AL-HOCEIMA' },
  { province: 'PROV-SIDI-IFNI', region: 'REG-GUELMIM-OUED-NOUN' },]

// Applique le découpage régional de façon idempotente et additive.
// Retourne un compte-rendu détaillé.
export async function importerDecoupage(
  prisma: PrismaClient,
  entiteId: number | null,
): Promise<{
  regionsCreees: number
  regionsMaj: number
  provincesRattachees: number
  provincesIntrouvables: string[]
  drProvSupprime: boolean
}> {
  let regionsCreees = 0
  let regionsMaj = 0
  let provincesRattachees = 0
  const provincesIntrouvables: string[] = []
  let drProvSupprime = false

  // Parent des régions : nœud « Directions Régionales » (DR). Fallback racine si absent.
  const parentRegions = await prisma.uniteOrganisationnelle.findUnique({
    where: { code: CODE_PARENT_REGIONS },
  })
  const parentRegionsId = parentRegions?.id ?? null

  // 1) Upsert des 12 régions sous DR.
  const regionIdParCode = new Map<string, number>()
  for (const reg of REGIONS) {
    const existant = await prisma.uniteOrganisationnelle.findUnique({ where: { code: reg.code } })
    if (existant) regionsMaj++
    else regionsCreees++
    const unite = await prisma.uniteOrganisationnelle.upsert({
      where: { code: reg.code },
      update: { nom: reg.nom, description: 'Région', entiteId, parentId: parentRegionsId },
      create: { code: reg.code, nom: reg.nom, description: 'Région', entiteId, parentId: parentRegionsId },
    })
    regionIdParCode.set(reg.code, unite.id)
  }

  // 2) Rattachement de chaque province à sa région (on ne modifie que le parentId).
  for (const { province, region } of MAPPING_PROVINCE_REGION) {
    const regionId = regionIdParCode.get(region)
    if (!regionId) continue
    const prov = await prisma.uniteOrganisationnelle.findUnique({ where: { code: province } })
    if (!prov) {
      provincesIntrouvables.push(province)
      continue
    }
    await prisma.uniteOrganisationnelle.update({
      where: { code: province },
      data: { parentId: regionId },
    })
    provincesRattachees++
  }

  // 3) Suppression du nœud intermédiaire DR-PROV s'il est devenu vide.
  const drProv = await prisma.uniteOrganisationnelle.findUnique({
    where: { code: CODE_PARENT_PROVINCES },
  })
  if (drProv) {
    const enfants = await prisma.uniteOrganisationnelle.count({ where: { parentId: drProv.id } })
    const membres = await prisma.user.count({ where: { uniteId: drProv.id } })
    const affectations = await prisma.affectationUnite.count({ where: { uniteId: drProv.id } })
    if (enfants === 0 && membres === 0 && affectations === 0) {
      await prisma.uniteOrganisationnelle.delete({ where: { id: drProv.id } })
      drProvSupprime = true
    }
  }

  return { regionsCreees, regionsMaj, provincesRattachees, provincesIntrouvables, drProvSupprime }
}
