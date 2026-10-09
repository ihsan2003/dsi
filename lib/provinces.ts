// Liste des provinces / préfectures (issue du fichier Excel « delegation »).
// Chaque province est rattachee, dans la table des unites organisationnelles,
// au noeud « Directions Provinciales/Prefectorales » (code DR-PROV) de l'organigramme.
// L'import est idempotent (upsert par code) et purement additif.

import type { PrismaClient } from '@prisma/client'

export type Province = { code: string; nom: string }

// Code du parent dans l'organigramme (voir lib/organigramme.ts).
export const CODE_PARENT_PROVINCES = 'DR-PROV'

export const PROVINCES: Province[] = [
  { code: 'PROV-AGADIR-IDA-OUTANANE', nom: 'Agadir Ida Outanane' },
  { code: 'PROV-CASA-AIN-CHOCK', nom: 'Casa Ain Chock' },
  { code: 'PROV-CASA-AIN-SBAA', nom: 'Casa Ain Sbaa' },
  { code: 'PROV-AL-HOCEIMA', nom: 'Al Hoceima' },
  { code: 'PROV-AZILAL', nom: 'Azilal' },
  { code: 'PROV-CASA-BEN-MSICK', nom: 'Casa Ben Msick' },
  { code: 'PROV-BENI-MELLAL', nom: 'Béni Mellal' },
  { code: 'PROV-BEN-SLIMANE', nom: 'Ben Slimane' },
  { code: 'PROV-BOULEMANE', nom: 'Boulemane' },
  { code: 'PROV-CASA-ANFA', nom: 'Casa- Anfa' },
  { code: 'PROV-CHEFCHAOUEN', nom: 'Chefchaouen' },
  { code: 'PROV-CHICHAOUA', nom: 'Chichaoua' },
  { code: 'PROV-OUED-EDDAHAB', nom: 'Oued Eddahab' },
  { code: 'PROV-EL-HAJEB', nom: 'El Hajeb' },
  { code: 'PROV-AL-HAOUZ', nom: 'Al Haouz' },
  { code: 'PROV-EL-JADIDA', nom: 'El Jadida' },
  { code: 'PROV-EL-KELAA-DES-SRAGHNA', nom: 'El Kelâa Des Sraghna' },
  { code: 'PROV-ERRACHIDIA', nom: 'Errachidia' },
  { code: 'PROV-ESSAOUIRA', nom: 'Essaouira' },
  { code: 'PROV-FES', nom: 'Fes' },
  { code: 'PROV-FIGUIG', nom: 'Figuig' },
  { code: 'PROV-GUELMIM', nom: 'Guelmim' },
  { code: 'PROV-IFRANE', nom: 'Ifrane' },
  { code: 'PROV-KENITRA', nom: 'Kénitra' },
  { code: 'PROV-KHEMISSET', nom: 'Khémisset' },
  { code: 'PROV-KHENIFRA', nom: 'Khénifra' },
  { code: 'PROV-KHOURIBGA', nom: 'Khouribga' },
  { code: 'PROV-LAAYOUNE', nom: 'Laâyoune' },
  { code: 'PROV-LARACHE', nom: 'Larache' },
  { code: 'PROV-MARRAKECH', nom: 'Marrakech' },
  { code: 'PROV-MEKNES', nom: 'Meknes' },
  { code: 'PROV-MOHAMMEDIA', nom: 'Mohammedia' },
  { code: 'PROV-NADOR', nom: 'Nador' },
  { code: 'PROV-OUARZAZATE', nom: 'Ouarzazate' },
  { code: 'PROV-OUJDA-ANGAD', nom: 'Oujda-angad' },
  { code: 'PROV-RABAT', nom: 'Rabat' },
  { code: 'PROV-SAFI', nom: 'Safi' },
  { code: 'PROV-SALE', nom: 'Salé' },
  { code: 'PROV-SETTAT', nom: 'Settat' },
  { code: 'PROV-SIDI-KACEM', nom: 'Sidi Kacem' },
  { code: 'PROV-TAN-TAN', nom: 'Tan Tan' },
  { code: 'PROV-TANGER-ASSILAH', nom: 'Tanger-assilah' },
  { code: 'PROV-TAOUNATE', nom: 'Taounate' },
  { code: 'PROV-TAROUDANT', nom: 'Taroudant' },
  { code: 'PROV-TATA', nom: 'Tata' },
  { code: 'PROV-TAZA', nom: 'Taza' },
  { code: 'PROV-SKHIRATE-TEMARA', nom: 'Skhirate-témara' },
  { code: 'PROV-TETOUAN', nom: 'Tétouan' },
  { code: 'PROV-TIZNIT', nom: 'Tiznit' },
  { code: 'PROV-ASSA-ZAG', nom: 'Assa-zag' },
  { code: 'PROV-ES-SEMARA', nom: 'Es-semara' },
  { code: 'PROV-BOUJDOUR', nom: 'Boujdour' },
  { code: 'PROV-JERADA', nom: 'Jerada' },
  { code: 'PROV-TAOURIRT', nom: 'Taourirt' },
  { code: 'PROV-INEZGANE-AIT-MELLOUL', nom: 'Inezgane Ait Melloul' },
  { code: 'PROV-CHTOUKA-AIT-BAHA', nom: 'Chtouka Ait Baha' },
  { code: 'PROV-ZAGORA', nom: 'Zagora' },
  { code: 'PROV-FAHS-ANJRA', nom: 'Fahs-anjra' },
  { code: 'PROV-MOULAY-YACOUB', nom: 'Moulay-yacoub' },
  { code: 'PROV-SEFROU', nom: 'Sefrou' },
  { code: 'PROV-MDIQ-FNIDEQ', nom: 'Mdiq-fnideq' },
  { code: 'PROV-BERKANE', nom: 'Berkane' },
  { code: 'PROV-CASA-SIDI-BERNOUSSI', nom: 'Casa Sidi Bernoussi' },
  { code: 'PROV-MEDIOUNA', nom: 'Mediouna' },
  { code: 'PROV-CASA-MOULAY-RACHID', nom: 'Casa Moulay Rachid' },
  { code: 'PROV-NOUACER', nom: 'Nouacer' },
  { code: 'PROV-CASA-HAY-HASSANI', nom: 'Casa Hay Hassani' },
  { code: 'PROV-CASA-AL-FIDA-MERS-SULTAN', nom: 'Casa Al Fida Mers Sultan' },
  { code: 'PROV-GUERCIF', nom: 'Guercif' },
  { code: 'PROV-AOUSSERD', nom: 'Aousserd' },
  { code: 'PROV-SIDI-BENNOUR', nom: 'Sidi Bennour' },
  { code: 'PROV-RHAMNA', nom: 'Rhamna' },
  { code: 'PROV-SIDI-SLIMANE', nom: 'Sidi Slimane' },
  { code: 'PROV-MIDELT', nom: 'Midelt' },
  { code: 'PROV-FQUIH-BEN-SALEH', nom: 'Fquih Ben Saleh' },
  { code: 'PROV-TARFAYA', nom: 'Tarfaya' },
  { code: 'PROV-DRIOUCH', nom: 'Driouch' },
  { code: 'PROV-TINGHIR', nom: 'Tinghir' },
  { code: 'PROV-YOUSSOUFIA', nom: 'Youssoufia' },
  { code: 'PROV-BERCHID', nom: 'Berchid' },
  { code: 'PROV-OUEZZANE', nom: 'Ouezzane' },
  { code: 'PROV-SIDI-IFNI', nom: 'Sidi Ifni' },
]

// Upsert idempotent des provinces sous le noeud DR-PROV.
// - parentId resolu via le code CODE_PARENT_PROVINCES ; si absent, les provinces
//   sont creees a la racine (parentId null) pour ne jamais bloquer l'import.
// - ne modifie ni responsable ni membres d'une unite existante.
export async function importerProvinces(
  prisma: PrismaClient,
  entiteId: number | null,
): Promise<{ crees: number; maj: number; parentTrouve: boolean }> {
  let crees = 0
  let maj = 0

  const parent = await prisma.uniteOrganisationnelle.findUnique({
    where: { code: CODE_PARENT_PROVINCES },
  })
  const parentId = parent?.id ?? null

  for (const prov of PROVINCES) {
    const existant = await prisma.uniteOrganisationnelle.findUnique({ where: { code: prov.code } })
    if (existant) maj++
    else crees++
    await prisma.uniteOrganisationnelle.upsert({
      where: { code: prov.code },
      update: { nom: prov.nom, description: 'Province/Préfecture', entiteId, parentId },
      create: { code: prov.code, nom: prov.nom, description: 'Province/Préfecture', entiteId, parentId },
    })
  }

  return { crees, maj, parentTrouve: !!parent }
}
