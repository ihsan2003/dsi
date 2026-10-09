export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI' && user.role !== 'RSSI')
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const [approbations, revocations] = await Promise.all([
      prisma.approbation.findMany({
        include: {
          demande: {
            select: {
              id: true,
              nomComplet: true,
              application: true,
              profilDemande: true,
              niveauPrivilege: true,
              statut: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 300,
      }),
      prisma.revocation.findMany({
        orderBy: { createdAt: 'desc' },
        take: 300,
      }),
    ])

    const stats = {
      approbations: approbations.length,
      approuvees: approbations.filter((a) => a.decision === 'APPROUVEE' || a.decision === 'ATTRIBUEE').length,
      rejetees: approbations.filter((a) => a.decision === 'REJETEE').length,
      revocations: revocations.filter((r) => r.type === 'REVOCATION').length,
      suspensions: revocations.filter((r) => r.type === 'SUSPENSION').length,
      reactivations: revocations.filter((r) => r.type === 'REACTIVATION').length,
    }

    return NextResponse.json({ approbations, revocations, stats })
  } catch (error: any) {
    console.error('GET tracabilite error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
