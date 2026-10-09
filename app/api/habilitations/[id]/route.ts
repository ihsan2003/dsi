export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI' && user.role !== 'RSSI')
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const id = Number((await params).id)
    const body = await req.json()
    const { action, motif } = body ?? {}

    const hab = await prisma.habilitation.findUnique({ where: { id } })
    if (!hab) return NextResponse.json({ error: 'Habilitation introuvable' }, { status: 404 })

    let data: any = {}
    let auditAction = ''
    if (action === 'REVOQUER') {
      data = { statut: 'REVOQUEE', motifRevocation: motif || 'Révocation manuelle', dateRevocation: new Date() }
      auditAction = 'REVOCATION_HABILITATION'
    } else if (action === 'SUSPENDRE') {
      data = { statut: 'SUSPENDUE' }
      auditAction = 'SUSPENSION_HABILITATION'
    } else if (action === 'REACTIVER') {
      data = { statut: 'ACTIVE', motifRevocation: null, dateRevocation: null }
      auditAction = 'REACTIVATION_HABILITATION'
    } else {
      return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
    }

    const updated = await prisma.habilitation.update({ where: { id }, data })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: auditAction, details: `${hab.applicationLibelle} - ${hab.profil} ${motif ? '(' + motif + ')' : ''}`, cible: String(id), entityType: 'HABILITATION' },
    })

    // Traçabilité structurée : historique des révocations / suspensions / réactivations
    const beneficiaire = await prisma.user.findUnique({ where: { id: hab.beneficiaireId }, select: { name: true } })
    const typeRevocation =
      action === 'REVOQUER' ? 'REVOCATION' : action === 'SUSPENDRE' ? 'SUSPENSION' : 'REACTIVATION'
    await prisma.revocation.create({
      data: {
        habilitationId: id,
        type: typeRevocation,
        motif: motif || undefined,
        applicationLibelle: hab.applicationLibelle,
        beneficiaireNom: beneficiaire?.name ?? undefined,
        effectueePar: user.id,
        effectueeParNom: user.name ?? undefined,
      },
    })
    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('PATCH habilitation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
