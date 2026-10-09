export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [total, enCours, validesCeMois, rejetees, parNiveau, parMois] = await Promise.all([
      prisma.demandeHabilitation.count(),
      prisma.demandeHabilitation.count({
        where: { statut: { in: ['EN_ATTENTE_RESPONSABLE', 'EN_ATTENTE_RSSI', 'EN_ATTENTE_ADMIN'] } },
      }),
      prisma.demandeHabilitation.count({
        where: { statut: 'ATTRIBUEE', dateAttribution: { gte: startOfMonth } },
      }),
      prisma.demandeHabilitation.count({ where: { statut: 'REJETEE' } }),
      prisma.demandeHabilitation.groupBy({
        by: ['niveauPrivilege'],
        _count: true,
      }),
      prisma.$queryRaw`
        SELECT TO_CHAR("createdAt", 'YYYY-MM') as mois, COUNT(*)::int as total
        FROM "DemandeHabilitation"
        WHERE "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY TO_CHAR("createdAt", 'YYYY-MM')
        ORDER BY mois
      ` as Promise<Array<{ mois: string; total: number }>>,
    ])

    const recentDemandes = await prisma.demandeHabilitation.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { demandeur: { select: { name: true } } },
    })

    // ===== KPI DE GOUVERNANCE (référentiel DGSSI) =====
    const [
      habilitationsActives,
      habilitationsPrivilegiees,
      exceptionsActives,
      conflitsSoD,
      habilitationsOrphelines,
      campagnesEnCours,
      applications,
    ] = await Promise.all([
      prisma.habilitation.count({ where: { statut: 'ACTIVE' } }),
      prisma.habilitation.count({ where: { statut: 'ACTIVE', niveauPrivilege: 'PRIVILEGIE' } }),
      prisma.exception.count({ where: { statut: 'ACTIVE' } }),
      prisma.demandeHabilitation.count({ where: { conflitSoD: { not: null } } }),
      prisma.habilitation.count({ where: { statut: 'ACTIVE', demandeId: null } }),
      prisma.campagneRevue.count({ where: { statut: 'EN_COURS' } }),
      prisma.application.findMany({ select: { criticite: true } }),
    ])

    // Habilitations actives d'agents désactivés (doit tendre vers 0)
    const habsActives = await prisma.habilitation.findMany({
      where: { statut: 'ACTIVE' },
      select: { beneficiaireId: true, dateFin: true },
    })
    const beneIds = Array.from(new Set(habsActives.map((h) => h.beneficiaireId)))
    const benes = beneIds.length
      ? await prisma.user.findMany({ where: { id: { in: beneIds } }, select: { id: true, actif: true } })
      : []
    const inactifsSet = new Set(benes.filter((b) => !b.actif).map((b) => b.id))
    const habsAgentsInactifs = habsActives.filter((h) => inactifsSet.has(h.beneficiaireId)).length
    const habsExpirees = habsActives.filter((h) => h.dateFin && new Date(h.dateFin) < now).length

    // Répartition des applications par criticité
    const critCount: Record<string, number> = {}
    for (const a of applications) critCount[a.criticite] = (critCount[a.criticite] ?? 0) + 1
    const parCriticite = Object.entries(critCount).map(([niveau, count]) => ({ niveau, count }))

    return NextResponse.json({
      kpis: { total, enCours, validesCeMois, rejetees },
      parNiveau: (parNiveau ?? []).map((p: any) => ({ niveau: p?.niveauPrivilege ?? 'Inconnu', count: p?._count ?? 0 })),
      parMois: parMois ?? [],
      recentDemandes: recentDemandes ?? [],
      gouvernance: {
        habilitationsActives,
        habilitationsPrivilegiees,
        exceptionsActives,
        conflitsSoD,
        habilitationsOrphelines,
        campagnesEnCours,
        habsAgentsInactifs,
        habsExpirees,
      },
      parCriticite,
    })
  } catch (error: any) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
