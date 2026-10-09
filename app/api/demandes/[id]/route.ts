export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const id = Number((await params).id)

    const demande = await prisma.demandeHabilitation.findUnique({
      where: { id },
      include: {
        demandeur: { select: { name: true, email: true, structure: true } },
        responsable: { select: { name: true, email: true } },
        approbations: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!demande) return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })
    return NextResponse.json(demande)
  } catch (error: any) {
    console.error('GET demande error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
