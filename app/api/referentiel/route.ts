export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const applications = await prisma.application.findMany({
      include: {
        ressources: { orderBy: { nom: 'asc' } },
        proprietaire: { select: { name: true, email: true } },
        _count: { select: { demandes: true } },
      },
      orderBy: { nom: 'asc' },
    })
    return NextResponse.json(applications)
  } catch (error: any) {
    console.error('GET referentiel error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { code, nom, description, criticite, proprietaireId, dateDebutExploitation, contraintesLimites, typeDeveloppement, typeUtilisation } = body ?? {}
    if (!code || !nom) return NextResponse.json({ error: 'Code et nom requis' }, { status: 400 })

    const existing = await prisma.application.findUnique({ where: { code } })
    if (existing) return NextResponse.json({ error: 'Ce code existe déjà' }, { status: 400 })

    const app = await prisma.application.create({
      data: {
        code, nom, description: description || null,
        criticite: criticite || 'MOYENNE',
        proprietaireId: proprietaireId ? Number(proprietaireId) : null,
        dateDebutExploitation: dateDebutExploitation ? new Date(dateDebutExploitation) : null,
        contraintesLimites: contraintesLimites || null,
        typeDeveloppement: typeDeveloppement || null,
        typeUtilisation: typeUtilisation || null,
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CREATION_APPLICATION', details: `Application ${nom} (${code})`, cible: String(app.id) },
    })
    return NextResponse.json(app)
  } catch (error: any) {
    console.error('POST referentiel error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { id, nom, description, criticite, proprietaireId, dateDebutExploitation, contraintesLimites, typeDeveloppement, typeUtilisation } = body ?? {}
    if (!id) return NextResponse.json({ error: 'Identifiant requis' }, { status: 400 })
    const aid = Number(id)

    const existing = await prisma.application.findUnique({ where: { id: aid } })
    if (!existing) return NextResponse.json({ error: 'Application introuvable' }, { status: 404 })

    const app = await prisma.application.update({
      where: { id: aid },
      data: {
        ...(nom !== undefined ? { nom } : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(criticite !== undefined ? { criticite: criticite || 'MOYENNE' } : {}),
        ...(proprietaireId !== undefined ? { proprietaireId: proprietaireId ? Number(proprietaireId) : null } : {}),
        ...(dateDebutExploitation !== undefined ? { dateDebutExploitation: dateDebutExploitation ? new Date(dateDebutExploitation) : null } : {}),
        ...(contraintesLimites !== undefined ? { contraintesLimites: contraintesLimites || null } : {}),
        ...(typeDeveloppement !== undefined ? { typeDeveloppement: typeDeveloppement || null } : {}),
        ...(typeUtilisation !== undefined ? { typeUtilisation: typeUtilisation || null } : {}),
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'MODIFICATION_APPLICATION', details: `Application ${app.nom} (${app.code})`, cible: String(app.id) },
    })
    return NextResponse.json(app)
  } catch (error: any) {
    console.error('PATCH referentiel error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
