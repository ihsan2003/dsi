export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const campagnes = await prisma.campagneRevue.findMany({
      include: { lignes: true },
      orderBy: { dateDebut: 'desc' },
    })

    // Enrichir chaque ligne avec l'habilitation + bénéficiaire
    const habIds = campagnes.flatMap((c) => c.lignes.map((l) => l.habilitationId))
    const habs = habIds.length
      ? await prisma.habilitation.findMany({
          where: { id: { in: habIds } },
          include: { beneficiaire: { select: { name: true, email: true } } },
        })
      : []
    const habMap = new Map(habs.map((h) => [h.id, h]))

    const enriched = campagnes.map((c) => ({
      ...c,
      lignes: c.lignes.map((l) => ({ ...l, habilitation: habMap.get(l.habilitationId) ?? null })),
    }))
    return NextResponse.json(enriched)
  } catch (error: any) {
    console.error('GET campagnes error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'RSSI' && user.role !== 'ADMIN_SI')
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { titre, perimetre } = body ?? {}
    if (!titre) return NextResponse.json({ error: 'Titre requis' }, { status: 400 })

    // Sélectionner les habilitations selon le périmètre
    let habWhere: any = { statut: 'ACTIVE' }
    if (perimetre === 'PRIVILEGIES') habWhere.niveauPrivilege = 'PRIVILEGIE'
    else if (perimetre === 'SENSIBLES') habWhere.niveauPrivilege = { in: ['SENSIBLE', 'PRIVILEGIE'] }
    const habs = await prisma.habilitation.findMany({ where: habWhere })

    const campagne = await prisma.campagneRevue.create({
      data: {
        titre,
        perimetre: perimetre || 'TOUS',
        statut: 'EN_COURS',
        createdBy: user.id,
        lignes: {
          create: habs.map((h) => ({ habilitationId: h.id, reviewerId: user.id, decision: 'EN_ATTENTE' })),
        },
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CREATION_CAMPAGNE', details: `${titre} (${habs.length} lignes)`, cible: String(campagne.id) },
    })
    return NextResponse.json(campagne)
  } catch (error: any) {
    console.error('POST campagnes error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
