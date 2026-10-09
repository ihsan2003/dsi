export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET : lecture des valeurs (accessible à tout utilisateur authentifié pour
// alimenter les listes déroulantes). Filtrable par ?categorie= et ?actif=1.
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const categorie = searchParams.get('categorie') || undefined
    const actifOnly = searchParams.get('actif') === '1'

    const valeurs = await prisma.parametreValeur.findMany({
      where: {
        ...(categorie ? { categorie } : {}),
        ...(actifOnly ? { actif: true } : {}),
      },
      orderBy: [{ categorie: 'asc' }, { ordre: 'asc' }, { libelle: 'asc' }],
    })
    return NextResponse.json(valeurs)
  } catch (error: any) {
    console.error('GET parametrage error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    let { categorie, code, libelle, description, couleur, ordre, actif } = body ?? {}
    if (!categorie || !code || !libelle) return NextResponse.json({ error: 'Catégorie, code et libellé requis' }, { status: 400 })
    code = String(code).trim().toUpperCase().replace(/\s+/g, '_')

    const existing = await prisma.parametreValeur.findUnique({ where: { categorie_code: { categorie, code } } })
    if (existing) return NextResponse.json({ error: 'Ce code existe déjà dans cette catégorie' }, { status: 400 })

    const valeur = await prisma.parametreValeur.create({
      data: {
        categorie, code, libelle,
        description: description || null,
        couleur: couleur || null,
        ordre: Number.isFinite(ordre) ? ordre : 0,
        actif: actif === undefined ? true : !!actif,
        protege: false,
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'CREATION_PARAMETRE', entityType: 'PARAMETRE', details: `${categorie} → ${libelle} (${code})`, cible: String(valeur.id) },
    })
    return NextResponse.json(valeur)
  } catch (error: any) {
    console.error('POST parametrage error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { id, libelle, description, couleur, ordre, actif } = body ?? {}
    if (!id) return NextResponse.json({ error: 'Identifiant requis' }, { status: 400 })
    const pid = Number(id)

    const current = await prisma.parametreValeur.findUnique({ where: { id: pid } })
    if (!current) return NextResponse.json({ error: 'Valeur introuvable' }, { status: 404 })

    const valeur = await prisma.parametreValeur.update({
      where: { id: pid },
      data: {
        ...(libelle !== undefined ? { libelle } : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(couleur !== undefined ? { couleur: couleur || null } : {}),
        ...(ordre !== undefined && Number.isFinite(ordre) ? { ordre } : {}),
        ...(actif !== undefined ? { actif: !!actif } : {}),
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'MODIFICATION_PARAMETRE', entityType: 'PARAMETRE', details: `${valeur.categorie} → ${valeur.libelle} (${valeur.code})`, cible: String(valeur.id) },
    })
    return NextResponse.json(valeur)
  } catch (error: any) {
    console.error('PATCH parametrage error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Identifiant requis' }, { status: 400 })
    const pid = Number(id)

    const current = await prisma.parametreValeur.findUnique({ where: { id: pid } })
    if (!current) return NextResponse.json({ error: 'Valeur introuvable' }, { status: 404 })
    if (current.protege) return NextResponse.json({ error: 'Cette valeur est protégée et ne peut pas être supprimée. Vous pouvez la désactiver.' }, { status: 400 })

    await prisma.parametreValeur.delete({ where: { id: pid } })
    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'SUPPRESSION_PARAMETRE', entityType: 'PARAMETRE', details: `${current.categorie} → ${current.libelle} (${current.code})`, cible: String(current.id) },
    })
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('DELETE parametrage error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
