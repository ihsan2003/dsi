export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET : entités, unités (avec parent/responsable/compteurs) et statistiques.
// Lecture ouverte à tous les utilisateurs authentifiés (organigramme).
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    // Historique des responsables d'une unité (timeline)
    const { searchParams } = new URL(req.url)
    const historiqueUniteId = searchParams.get('historiqueResponsabilite')
    if (historiqueUniteId) {
      const historique = await prisma.responsabiliteUnite.findMany({
        where: { uniteId: Number(historiqueUniteId) },
        orderBy: [{ active: 'desc' }, { dateDebut: 'desc' }],
      })
      return NextResponse.json({ historique })
    }

    const [entites, unites] = await Promise.all([
      prisma.entite.findMany({ orderBy: { nom: 'asc' } }),
      prisma.uniteOrganisationnelle.findMany({
        include: {
          entite: { select: { code: true, nom: true } },
          parent: { select: { code: true, nom: true } },
          responsable: { select: { name: true, email: true } },
          membres: { select: { id: true, name: true, email: true, role: true, fonction: true }, orderBy: { name: 'asc' } },
          _count: { select: { membres: true, enfants: true } },
        },
        orderBy: { nom: 'asc' },
      }),
    ])

    const stats = {
      entites: entites.length,
      unites: unites.length,
      racines: unites.filter((u) => !u.parentId).length,
      avecResponsable: unites.filter((u) => u.responsableId).length,
      sansResponsable: unites.filter((u) => !u.responsableId).length,
      membresRattaches: unites.reduce((acc, u) => acc + (u._count?.membres ?? 0), 0),
    }

    return NextResponse.json({ entites, unites, stats })
  } catch (error: any) {
    console.error('GET organisation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST : création d'une unité organisationnelle (ADMIN_SI uniquement)
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { code, nom, description, parentId, responsableId, adresse, longitude, latitude } = body ?? {}
    if (!code || !nom) return NextResponse.json({ error: 'Code et nom requis' }, { status: 400 })

    const toNum = (v: any) => {
      if (v === undefined || v === null || v === '') return null
      const n = Number(v)
      return Number.isFinite(n) ? n : null
    }

    const existing = await prisma.uniteOrganisationnelle.findUnique({ where: { code } })
    if (existing) return NextResponse.json({ error: 'Ce code d\'unité existe déjà' }, { status: 409 })

    // Rattache à l'entité principale par défaut (ou la première disponible).
    const entite = (await prisma.entite.findUnique({ where: { code: 'ORG' } }))
      ?? (await prisma.entite.findFirst())

    const unite = await prisma.uniteOrganisationnelle.create({
      data: {
        code,
        nom,
        description: description || null,
        entiteId: entite?.id ?? null,
        parentId: parentId ? Number(parentId) : null,
        responsableId: responsableId ? Number(responsableId) : null,
        adresse: adresse || null,
        longitude: toNum(longitude),
        latitude: toNum(latitude),
      },
    })

    // Ouvre la première responsabilité active si un responsable est désigné.
    if (responsableId) {
      const resp = await prisma.user.findUnique({ where: { id: Number(responsableId) }, select: { name: true, email: true } })
      await prisma.responsabiliteUnite.create({
        data: {
          uniteId: unite.id,
          responsableId: Number(responsableId),
          uniteNom: unite.nom,
          responsableNom: resp?.name || resp?.email || 'Inconnu',
          affectePar: admin.id,
          affecteParNom: admin.name || admin.email || null,
          active: true,
        },
      })
    }

    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'CREATION_UNITE_ORG', details: `Unité ${code} — ${nom} créée`, cible: String(unite.id) },
    })

    return NextResponse.json(unite, { status: 201 })
  } catch (error: any) {
    console.error('POST organisation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// PATCH : modification d'une unité (nom, description, parent, responsable) — ADMIN_SI
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { id, nom, description, parentId, responsableId, adresse, longitude, latitude } = body ?? {}
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    const uid = Number(id)

    // Empêche une unité d'être son propre parent.
    if (parentId && Number(parentId) === uid) return NextResponse.json({ error: 'Une unité ne peut pas être son propre parent' }, { status: 400 })

    const toNum = (v: any) => {
      if (v === undefined || v === null || v === '') return null
      const n = Number(v)
      return Number.isFinite(n) ? n : null
    }

    const actuelle = await prisma.uniteOrganisationnelle.findUnique({ where: { id: uid }, select: { responsableId: true, nom: true } })
    if (!actuelle) return NextResponse.json({ error: 'Unité introuvable' }, { status: 404 })

    const data: any = {}
    if (nom !== undefined) data.nom = nom
    if (description !== undefined) data.description = description || null
    if (parentId !== undefined) data.parentId = parentId ? Number(parentId) : null
    if (responsableId !== undefined) data.responsableId = responsableId ? Number(responsableId) : null
    if (adresse !== undefined) data.adresse = adresse || null
    if (longitude !== undefined) data.longitude = toNum(longitude)
    if (latitude !== undefined) data.latitude = toNum(latitude)

    // Gestion de l'historique de responsabilité si le responsable change.
    const nouveauResp = responsableId ? Number(responsableId) : null
    const responsableChange = responsableId !== undefined && nouveauResp !== (actuelle.responsableId || null)
    if (responsableChange) {
      // Clôture la responsabilité active en cours (le cas échéant).
      await prisma.responsabiliteUnite.updateMany({
        where: { uniteId: uid, active: true },
        data: { active: false, dateFin: new Date() },
      })
      // Ouvre une nouvelle responsabilité active.
      if (nouveauResp) {
        const resp = await prisma.user.findUnique({ where: { id: nouveauResp }, select: { name: true, email: true } })
        await prisma.responsabiliteUnite.create({
          data: {
            uniteId: uid,
            responsableId: nouveauResp,
            uniteNom: nom || actuelle.nom,
            responsableNom: resp?.name || resp?.email || 'Inconnu',
            affectePar: admin.id,
            affecteParNom: admin.name || admin.email || null,
            active: true,
          },
        })
      }
    }

    const unite = await prisma.uniteOrganisationnelle.update({ where: { id: uid }, data })

    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'MODIFICATION_UNITE_ORG', details: `Unité ${unite.code} — ${unite.nom} mise à jour`, cible: String(unite.id) },
    })

    return NextResponse.json({ id: unite.id })
  } catch (error: any) {
    console.error('PATCH organisation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// DELETE : suppression d'une unité sans enfants ni membres — ADMIN_SI
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    const uid = Number(id)

    const unite = await prisma.uniteOrganisationnelle.findUnique({
      where: { id: uid },
      include: { _count: { select: { membres: true, enfants: true } } },
    })
    if (!unite) return NextResponse.json({ error: 'Unité introuvable' }, { status: 404 })
    if ((unite._count?.membres ?? 0) > 0) return NextResponse.json({ error: 'Impossible : des utilisateurs sont rattachés à cette unité' }, { status: 409 })
    if ((unite._count?.enfants ?? 0) > 0) return NextResponse.json({ error: 'Impossible : cette unité contient des sous-unités' }, { status: 409 })

    await prisma.uniteOrganisationnelle.delete({ where: { id: uid } })

    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'SUPPRESSION_UNITE_ORG', details: `Unité ${unite.code} — ${unite.nom} supprimée`, cible: String(unite.id) },
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('DELETE organisation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
