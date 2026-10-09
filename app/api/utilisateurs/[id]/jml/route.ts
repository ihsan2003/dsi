export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// Cycle de vie (JML) : départ (LEAVER) ou mutation (MOVER)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const id = Number((await params).id)
    const body = await req.json()
    const { action, nouvelleStructure } = body ?? {}

    const cible = await prisma.user.findUnique({ where: { id } })
    if (!cible) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })

    if (action === 'LEAVER') {
      // Révoquer toutes les habilitations actives + désactiver le compte
      const result = await prisma.habilitation.updateMany({
        where: { beneficiaireId: id, statut: { in: ['ACTIVE', 'SUSPENDUE'] } },
        data: { statut: 'REVOQUEE', motifRevocation: 'Départ de l\'agent (JML)', dateRevocation: new Date() },
      })
      await prisma.user.update({ where: { id }, data: { actif: false } })
      await prisma.journalAudit.create({
        data: { userId: Number(user.id), action: 'JML_DEPART', details: `Départ de ${cible.name} - ${result.count} habilitation(s) révoquée(s)`, cible: String(id) },
      })
      return NextResponse.json({ ok: true, revoquees: result.count })
    } else if (action === 'MOVER') {
      // Suspendre les habilitations pour réévaluation + changer la structure
      const result = await prisma.habilitation.updateMany({
        where: { beneficiaireId: id, statut: 'ACTIVE' },
        data: { statut: 'SUSPENDUE' },
      })
      if (nouvelleStructure) await prisma.user.update({ where: { id }, data: { structure: nouvelleStructure } })
      await prisma.journalAudit.create({
        data: { userId: Number(user.id), action: 'JML_MUTATION', details: `Mutation de ${cible.name}${nouvelleStructure ? ' vers ' + nouvelleStructure : ''} - ${result.count} habilitation(s) suspendue(s)`, cible: String(id) },
      })
      return NextResponse.json({ ok: true, suspendues: result.count })
    }
    return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
  } catch (error: any) {
    console.error('POST JML error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
