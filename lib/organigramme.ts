// Organigramme officiel (issu de l'image fournie par la Direction).
// Sert de source pour peupler la table des unites organisationnelles.
// Structure hierarchique : Direction > (Inspection / Direction Adjointe / Directions Regionales)
//   > Sous-directions > Divisions > Services.
// L'import est idempotent (upsert par code) et purement additif : aucune unite existante n'est supprimee.

import type { PrismaClient } from '@prisma/client'

export type NoeudOrg = {
  code: string
  nom: string
  niveau: string // libelle du niveau (Direction, Sous-direction, Division, Service...)
  description?: string
  enfants?: NoeudOrg[]
}

export const ORGANIGRAMME: NoeudOrg = {
  code: 'DIR',
  nom: 'Direction',
  niveau: 'Direction',
  enfants: [
    {
      code: 'INSP',
      nom: 'Inspection',
      niveau: 'Inspection',
      enfants: [
        {
          code: 'INSP-DIV-ADM',
          nom: "Division de l'Inspection Administrative",
          niveau: 'Division',
          enfants: [
            { code: 'INSP-SRV-ADM', nom: "Service de l'Inspection Administrative", niveau: 'Service' },
          ],
        },
        {
          code: 'INSP-DIV-FIN',
          nom: "Division de l'Inspection Financière et Comptable",
          niveau: 'Division',
          enfants: [
            { code: 'INSP-SRV-FIN', nom: "Service de l'Inspection Financière", niveau: 'Service' },
          ],
        },
        {
          code: 'INSP-DIV-TECH',
          nom: "Division de l'Inspection Technique et des Programmes",
          niveau: 'Division',
          enfants: [
            { code: 'INSP-SRV-TECH', nom: "Service de l'Inspection Technique", niveau: 'Service' },
          ],
        },
      ],
    },
    {
      code: 'DR',
      nom: 'Directions Régionales',
      niveau: 'Direction régionale',
      enfants: [
        { code: 'DR-PROV', nom: 'Directions Provinciales/Préfectorales', niveau: 'Direction provinciale/préfectorale' },
      ],
    },
    {
      code: 'DIR-ADJ',
      nom: 'Direction Adjointe',
      niveau: 'Direction adjointe',
      enfants: [
        {
          code: 'SD-ISP',
          nom: "Sous-Direction de l'Ingénierie Sociale et de la planification",
          niveau: 'Sous-direction',
          enfants: [
            {
              code: 'DIV-IS',
              nom: "Division de l'Ingénierie Sociale",
              niveau: 'Division',
              enfants: [
                { code: 'SRV-IVS', nom: "Service de l'Ingénierie de la Veille Sociale et des études", niveau: 'Service' },
                { code: 'SRV-STAT', nom: 'Service des Statistiques et des Indicateurs', niveau: 'Service' },
              ],
            },
            {
              code: 'DIV-PSP',
              nom: 'Division de la Planification Stratégique et de la Programmation',
              niveau: 'Division',
              enfants: [
                { code: 'SRV-PSE', nom: "Service de la Planification, du Suivi et d'évaluation des programmes", niveau: 'Service' },
                { code: 'SRV-PART', nom: 'Service du Partenariat', niveau: 'Service' },
              ],
            },
          ],
        },
        {
          code: 'SD-AAF',
          nom: 'Sous-Direction des Affaires Administratives et Financières',
          niveau: 'Sous-direction',
          enfants: [
            {
              code: 'DIV-RF',
              nom: 'Division des Ressources Financières',
              niveau: 'Division',
              enfants: [
                { code: 'SRV-COMPTA', nom: 'Service de la Comptabilité', niveau: 'Service' },
                { code: 'SRV-BUDG', nom: 'Service du Budget et de la Programmation', niveau: 'Service' },
                { code: 'SRV-RECOUV', nom: 'Service du Recouvrement', niveau: 'Service' },
                { code: 'SRV-ORDPAI', nom: "Service de l'Ordonnancement et du Paiement", niveau: 'Service' },
              ],
            },
            {
              code: 'DIV-RH',
              nom: 'Division des Ressources Humaines',
              niveau: 'Division',
              enfants: [
                { code: 'SRV-GESTPERS', nom: 'Service de la Gestion du Personnel', niveau: 'Service' },
                { code: 'SRV-COUVSOC', nom: 'Service de la Couverture Sociale', niveau: 'Service' },
                { code: 'SRV-DEVRH', nom: 'Service de Développement des RH', niveau: 'Service' },
              ],
            },
            {
              code: 'DIV-PL',
              nom: 'Division du Patrimoine et de la Logistique',
              niveau: 'Division',
              enfants: [
                { code: 'SRV-PATBAT', nom: 'Service du Patrimoine et des Bâtiments', niveau: 'Service' },
                { code: 'SRV-ACHATS', nom: 'Service des Achats', niveau: 'Service' },
                { code: 'SRV-LOGMG', nom: 'Service de la Logistique et des Moyens Généraux', niveau: 'Service' },
                { code: 'SRV-ARCH', nom: 'Service de la Gestion des Archives', niveau: 'Service' },
              ],
            },
          ],
        },
        {
          code: 'SD-AS',
          nom: "Sous-Direction de l'Assistance Sociale",
          niveau: 'Sous-direction',
          enfants: [
            {
              code: 'DIV-SAS',
              nom: "Division de la Solidarité et de l'assistance sociale",
              niveau: 'Division',
              enfants: [
                { code: 'SRV-SOLIDH', nom: "Service de la Solidarité et de l'Action Humanitaire", niveau: 'Service' },
                { code: 'SRV-ACCPSH', nom: "Service de l'Assistance et d'accompagnement des PSH", niveau: 'Service' },
                { code: 'SRV-SABRI', nom: 'Service des personnes sans abris', niveau: 'Service' },
              ],
            },
            {
              code: 'DIV-PPF',
              nom: 'Division de la Protection et de la Promotion Familiale',
              niveau: 'Division',
              enfants: [
                { code: 'SRV-ACCENF', nom: "Service d'Accompagnement et de Protection de l'Enfance", niveau: 'Service' },
                { code: 'SRV-ETABENF', nom: "Service des Établissements d'Accueil et de Protection des Enfants", niveau: 'Service' },
                { code: 'SRV-STRPSH', nom: "Service des Structures d'Accueil et d'Aide des PSH", niveau: 'Service' },
                { code: 'SRV-PPAGE', nom: 'Service de Protection des Personnes Âgées et de la Promotion Familiale', niveau: 'Service' },
              ],
            },
            {
              code: 'DIV-IA',
              nom: "Division de l'intégration et de l'Autonomisation",
              niveau: 'Division',
              enfants: [
                { code: 'SRV-ASFEM', nom: "Service d'Assistance Sociale à la Femme", niveau: 'Service' },
                { code: 'SRV-CAPFEM', nom: 'Service des Centres d\'Accueil et de Protection de la Femme', niveau: 'Service' },
                { code: 'SRV-AISFEM', nom: "Service de l'Autonomisation et de l'Insertion Sociale de la Femme", niveau: 'Service' },
              ],
            },
          ],
        },
        {
          code: 'DIV-SID',
          nom: "Division des Systèmes d'information et de la Digitalisation",
          niveau: 'Division',
          enfants: [
            { code: 'SRV-ETUDEV', nom: "Service d'Études et développement des SI", niveau: 'Service' },
            { code: 'SRV-MAINTSI', nom: 'Service de Gestion, de Maintenance et de Support des SI', niveau: 'Service' },
          ],
        },
        { code: 'SRV-AUDIT', nom: "Service de l'Audit, de la Qualité et du Contrôle de Gestion", niveau: 'Service' },
        { code: 'SRV-COMM', nom: 'Service de la Communication', niveau: 'Service' },
        { code: 'SRV-COOP', nom: 'Service de la Coopération', niveau: 'Service' },
        { code: 'SRV-JURID', nom: 'Service du Contentieux et des Affaires Juridiques', niveau: 'Service' },
      ],
    },
  ],
}

// Compte le nombre total de noeuds de l'arbre.
export function compterNoeuds(n: NoeudOrg = ORGANIGRAMME): number {
  return 1 + (n.enfants?.reduce((acc, e) => acc + compterNoeuds(e), 0) ?? 0)
}

// Upsert idempotent de l'organigramme dans la table des unites organisationnelles.
// - Rattache chaque unite a l'entite passee (entiteId).
// - Resout le parentId par le code du parent (les parents sont traites avant les enfants).
// - Ne modifie ni le responsable ni les membres d'une unite existante.
export async function importerOrganigramme(
  prisma: PrismaClient,
  entiteId: number | null,
): Promise<{ crees: number; maj: number }> {
  let crees = 0
  let maj = 0

  async function traiter(noeud: NoeudOrg, parentId: number | null) {
    const description = noeud.description ? `${noeud.niveau} — ${noeud.description}` : noeud.niveau
    const existant = await prisma.uniteOrganisationnelle.findUnique({ where: { code: noeud.code } })
    if (existant) maj++
    else crees++
    const unite = await prisma.uniteOrganisationnelle.upsert({
      where: { code: noeud.code },
      update: { nom: noeud.nom, description, entiteId, parentId },
      create: { code: noeud.code, nom: noeud.nom, description, entiteId, parentId },
    })
    for (const enfant of noeud.enfants ?? []) {
      await traiter(enfant, unite.id)
    }
  }

  await traiter(ORGANIGRAMME, null)
  return { crees, maj }
}
