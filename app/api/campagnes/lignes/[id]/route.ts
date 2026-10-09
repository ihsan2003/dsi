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
    const { decision, commentaire } = body ?? {}
    const valides = ['CONFIRMER', 'MODIFIER', 'REVOQUER', 'EXCEPTION', 'EN_ATTENTE']
    if (!valides.includes(decision)) return NextResponse.json({ error: 'Décision invalide' }, { status: 400 })

    const ligne = await prisma.ligneRevue.update({
      where: { id },
      data: { decision, commentaire: commentaire || null, dateDecision: new Date(), reviewerId: user.id },
    })

    // Si la décision est REVOQUER, révoquer l'habilitation associée
    if (decision === 'REVOQUER') {
      await prisma.habilitation.update({
        where: { id: ligne.habilitationId },
        data: { statut: 'REVOQUEE', motifRevocation: `Révocation suite à revue: ${commentaire || 'Non justifié'}`, dateRevocation: new Date() },
      })
    }
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'DECISION_REVUE', details: `${decision} - ligne ${id}`, cible: String(ligne.campagneId) },
    })
    return NextResponse.json(ligne)
  } catch (error: any) {
    console.error('PATCH ligne revue error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
