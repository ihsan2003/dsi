export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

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
    if (action !== 'REVOQUER') return NextResponse.json({ error: 'Action invalide' }, { status: 400 })

    const updated = await prisma.exception.update({ where: { id }, data: { statut: 'REVOQUEE' } })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'REVOCATION_EXCEPTION', details: `Exception ${updated.numero}`, cible: String(id) },
    })
    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('PATCH exception error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
