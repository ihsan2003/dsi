export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const revues = await prisma.revueDroits.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(revues)
  } catch (error: any) {
    console.error('GET revues error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI' && user.role !== 'RSSI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const revue = await prisma.revueDroits.create({
      data: {
        titre: body.titre,
        type: body.type || 'TRIMESTRIELLE',
        observations: body.observations,
      },
    })

    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CREATION_REVUE', details: `Revue ${revue.titre} créée`, cible: String(revue.id) },
    })

    return NextResponse.json(revue, { status: 201 })
  } catch (error: any) {
    console.error('POST revue error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
