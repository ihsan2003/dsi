export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any

    let where: any = {}
    if (user.role === 'DEMANDEUR') {
      where = { beneficiaireId: Number(user.id) }
    } else if (user.role === 'RESPONSABLE') {
      where = { demande: { responsableId: Number(user.id) } }
    }
    // RSSI + ADMIN_SI : toutes

    const habilitations = await prisma.habilitation.findMany({
      where,
      include: {
        beneficiaire: { select: { name: true, email: true, structure: true } },
        demande: { select: { id: true, responsableId: true } },
      },
      orderBy: { dateDebut: 'desc' },
    })
    return NextResponse.json(habilitations)
  } catch (error: any) {
    console.error('GET habilitations error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
