export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const exceptions = await prisma.exception.findMany({ orderBy: { createdAt: 'desc' } })
    // Enrichir avec le nom du bénéficiaire
    const beneIds = exceptions.map((e) => e.beneficiaireId).filter(Boolean) as number[]
    const benes = beneIds.length
      ? await prisma.user.findMany({ where: { id: { in: beneIds } }, select: { id: true, name: true, email: true } })
      : []
    const beneMap = new Map(benes.map((b) => [b.id, b]))
    const enriched = exceptions.map((e) => ({
      ...e,
      beneficiaire: e.beneficiaireId ? beneMap.get(e.beneficiaireId) ?? null : null,
    }))
    return NextResponse.json(enriched)
  } catch (error: any) {
    console.error('GET exceptions error:', error)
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
    const { beneficiaireId, motif, descriptionRisque, controlesCompensatoires, dateFin } = body ?? {}
    if (!motif || !descriptionRisque || !controlesCompensatoires || !dateFin)
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })

    const count = await prisma.exception.count()
    const numero = `EXC-2026-${String(count + 1).padStart(3, '0')}`

    const exc = await prisma.exception.create({
      data: {
        numero,
        beneficiaireId: beneficiaireId ? Number(beneficiaireId) : null,
        motif, descriptionRisque, controlesCompensatoires,
        approuveePar: user.id, approuveeParNom: user.name || null,
        dateFin: new Date(dateFin),
        statut: 'ACTIVE',
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CREATION_EXCEPTION', details: `Exception ${numero}`, cible: String(exc.id) },
    })
    return NextResponse.json(exc)
  } catch (error: any) {
    console.error('POST exceptions error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
