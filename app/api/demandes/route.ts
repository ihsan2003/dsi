export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    const { searchParams } = new URL(req.url)
    const statut = searchParams.get('statut')
    const niveau = searchParams.get('niveau')

    let where: any = {}

    if (user.role === 'DEMANDEUR') {
      where.demandeurId = Number(user.id)
    } else if (user.role === 'RESPONSABLE') {
      where.responsableId = Number(user.id)
    } else if (user.role === 'RSSI') {
      // RSSI voit les demandes sensibles/privilégiées
    }
    // ADMIN_SI voit tout

    if (statut) where.statut = statut
    if (niveau) where.niveauPrivilege = niveau

    const demandes = await prisma.demandeHabilitation.findMany({
      where,
      include: { demandeur: { select: { name: true, email: true } }, responsable: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(demandes)
  } catch (error: any) {
    console.error('GET demandes error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    const body = await req.json()

    const demande = await prisma.demandeHabilitation.create({
      data: {
        demandeurId: Number(user.id),
        nomComplet: body.nomComplet,
        fonction: body.fonction,
        structure: body.structure,
        responsableId: Number(body.responsableId),
        application: body.application,
        profilDemande: body.profilDemande,
        niveauPrivilege: body.niveauPrivilege || 'STANDARD',
        justification: body.justification,
        dureeValidite: body.dureeValidite || 'PERMANENTE',
        dateFinValidite: body.dateFinValidite ? new Date(body.dateFinValidite) : null,
        statut: 'EN_ATTENTE_RESPONSABLE',
      },
    })

    // Audit
    await prisma.journalAudit.create({
      data: {
        userId: Number(user.id),
        action: 'CREATION_DEMANDE',
        details: `Demande créée pour ${body.application} (${body.niveauPrivilege})`,
        cible: String(demande.id),
      },
    })

    return NextResponse.json(demande, { status: 201 })
  } catch (error: any) {
    console.error('POST demande error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
