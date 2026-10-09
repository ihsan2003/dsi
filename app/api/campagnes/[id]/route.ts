export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// Clôture d'une campagne
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'RSSI' && user.role !== 'ADMIN_SI')
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const id = Number((await params).id)
    const body = await req.json()
    const { action } = body ?? {}
    if (action !== 'CLOTURER') return NextResponse.json({ error: 'Action invalide' }, { status: 400 })

    const updated = await prisma.campagneRevue.update({
      where: { id },
      data: { statut: 'CLOTUREE', dateCloture: new Date() },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CLOTURE_CAMPAGNE', details: updated.titre, cible: String(id) },
    })
    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('PATCH campagne error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
