export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET : liste des comptes applicatifs (ADMIN_SI + RSSI)
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI' && user.role !== 'RSSI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const comptes = await prisma.compteApplicatif.findMany({
      include: {
        titulaire: { select: { name: true, email: true, structure: true } },
        application: { select: { code: true, nom: true } },
      },
      orderBy: [{ aPrivilege: 'desc' }, { createdAt: 'desc' }],
    })

    const stats = {
      total: comptes.length,
      privilegies: comptes.filter((c) => c.aPrivilege).length,
      service: comptes.filter((c) => c.type === 'SERVICE').length,
      generiques: comptes.filter((c) => c.type === 'GENERIQUE').length,
      orphelins: comptes.filter((c) => !c.titulaireId && (c.type === 'NOMINATIF' || c.type === 'ADMINISTRATION')).length,
      desactives: comptes.filter((c) => c.statut === 'DESACTIVE').length,
    }

    return NextResponse.json({ comptes, stats })
  } catch (error: any) {
    console.error('GET comptes-applicatifs error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST : création d'un compte (ADMIN_SI uniquement)
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { identifiant, libelle, type, annuaire, titulaireId, applicationId, systeme, aPrivilege } = body ?? {}
    if (!identifiant) return NextResponse.json({ error: 'Identifiant requis' }, { status: 400 })

    const existing = await prisma.compteApplicatif.findUnique({ where: { identifiant } })
    if (existing) return NextResponse.json({ error: 'Cet identifiant de compte existe déjà' }, { status: 409 })

    const compte = await prisma.compteApplicatif.create({
      data: {
        identifiant,
        libelle: libelle || null,
        type: type || 'NOMINATIF',
        annuaire: annuaire || 'AD',
        titulaireId: titulaireId ? Number(titulaireId) : null,
        applicationId: applicationId ? Number(applicationId) : null,
        systeme: systeme || null,
        aPrivilege: !!aPrivilege,
        statut: 'ACTIF',
      },
    })

    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'CREATION_COMPTE', details: `Compte ${identifiant} (${type || 'NOMINATIF'}) créé`, cible: String(compte.id) },
    })

    return NextResponse.json(compte, { status: 201 })
  } catch (error: any) {
    console.error('POST comptes-applicatifs error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// PATCH : modification statut / privilège (ADMIN_SI uniquement)
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { id, statut, aPrivilege } = body ?? {}
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    const cid = Number(id)

    const updateData: any = {}
    if (statut) {
      updateData.statut = statut
      updateData.dateDesactivation = statut === 'DESACTIVE' ? new Date() : null
    }
    if (aPrivilege !== undefined) updateData.aPrivilege = !!aPrivilege

    const compte = await prisma.compteApplicatif.update({ where: { id: cid }, data: updateData })

    await prisma.journalAudit.create({
      data: {
        userId: Number(admin.id),
        action: statut === 'DESACTIVE' ? 'DESACTIVATION_COMPTE_APPLICATIF' : 'MODIFICATION_COMPTE',
        details: `Compte ${compte.identifiant} mis à jour${statut ? ` (statut : ${statut})` : ''}`,
        cible: String(compte.id),
      },
    })

    return NextResponse.json({ id: compte.id, statut: compte.statut, aPrivilege: compte.aPrivilege })
  } catch (error: any) {
    console.error('PATCH comptes-applicatifs error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
