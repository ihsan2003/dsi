export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET : systèmes (avec applications + bases) et bases de données (avec système),
// ainsi que la liste des applications pour les rattachements. Lecture ouverte
// à tout utilisateur authentifié ; les mutations sont réservées à l'ADMIN_SI.
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const [systemes, bases, applications] = await Promise.all([
      prisma.systeme.findMany({
        include: {
          _count: { select: { applications: true, bases: true } },
          bases: { select: { id: true, nom: true, type: true } },
          applications: { select: { id: true, code: true, nom: true } },
        },
        orderBy: { nom: 'asc' },
      }),
      prisma.baseDeDonnees.findMany({
        include: { systeme: { select: { code: true, nom: true } } },
        orderBy: { nom: 'asc' },
      }),
      prisma.application.findMany({ select: { id: true, code: true, nom: true, systemeId: true }, orderBy: { nom: 'asc' } }),
    ])

    const stats = {
      systemes: systemes.length,
      systemesProd: systemes.filter((s) => s.environnement === 'PRODUCTION').length,
      systemesMaintenance: systemes.filter((s) => s.statut === 'MAINTENANCE').length,
      bases: bases.length,
      basesCritiques: bases.filter((b) => b.criticite === 'HAUTE' || b.criticite === 'CRITIQUE').length,
      appsRattachees: applications.filter((a) => a.systemeId).length,
    }

    return NextResponse.json({ systemes, bases, applications, stats })
  } catch (error: any) {
    console.error('GET si-technique error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST : création d'un système ou d'une base (ADMIN_SI). Champ discriminant `entite`.
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const entite = body?.entite

    if (entite === 'systeme') {
      const { code, nom, type, environnement, statut, description, hebergement } = body ?? {}
      if (!code || !nom) return NextResponse.json({ error: 'Code et nom requis' }, { status: 400 })
      const existing = await prisma.systeme.findUnique({ where: { code } })
      if (existing) return NextResponse.json({ error: 'Ce code de système existe déjà' }, { status: 409 })
      const systeme = await prisma.systeme.create({
        data: {
          code, nom,
          type: type || 'SERVEUR',
          environnement: environnement || null,
          statut: statut || 'ACTIF',
          description: description || null,
          hebergement: hebergement || null,
        },
      })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'CREATION_SYSTEME', entityType: 'SYSTEME', details: `Système ${code} — ${nom} créé`, cible: String(systeme.id) },
      })
      return NextResponse.json(systeme, { status: 201 })
    }

    if (entite === 'base') {
      const { nom, type, version, environnement, criticite, statut, systemeId } = body ?? {}
      if (!nom) return NextResponse.json({ error: 'Nom requis' }, { status: 400 })
      const base = await prisma.baseDeDonnees.create({
        data: {
          nom,
          type: type || 'POSTGRESQL',
          version: version || null,
          environnement: environnement || null,
          criticite: criticite || 'MOYENNE',
          statut: statut || 'ACTIF',
          systemeId: systemeId ? Number(systemeId) : null,
        },
      })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'CREATION_BASE_DONNEES', entityType: 'BASE_DONNEES', details: `Base ${nom} (${base.type}) créée`, cible: String(base.id) },
      })
      return NextResponse.json(base, { status: 201 })
    }

    return NextResponse.json({ error: 'Entité inconnue' }, { status: 400 })
  } catch (error: any) {
    console.error('POST si-technique error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// PATCH : mise à jour d'un système, d'une base, ou rattachement d'une application à un système (ADMIN_SI)
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const body = await req.json()
    const { entite, id } = body ?? {}
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    const nid = Number(id)

    if (entite === 'systeme') {
      const data: any = {}
      for (const k of ['nom', 'type', 'environnement', 'statut', 'description', 'hebergement']) {
        if (body[k] !== undefined) data[k] = body[k] || null
      }
      const systeme = await prisma.systeme.update({ where: { id: nid }, data })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'MODIFICATION_SYSTEME', entityType: 'SYSTEME', details: `Système ${systeme.code} mis à jour`, cible: String(systeme.id) },
      })
      return NextResponse.json({ id: systeme.id })
    }

    if (entite === 'base') {
      const data: any = {}
      for (const k of ['nom', 'type', 'version', 'environnement', 'criticite', 'statut', 'systemeId']) {
        if (body[k] !== undefined) data[k] = body[k] || null
      }
      if (data.systemeId !== undefined) data.systemeId = data.systemeId ? Number(data.systemeId) : null
      const base = await prisma.baseDeDonnees.update({ where: { id: nid }, data })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'MODIFICATION_BASE_DONNEES', entityType: 'BASE_DONNEES', details: `Base ${base.nom} mise à jour`, cible: String(base.id) },
      })
      return NextResponse.json({ id: base.id })
    }

    if (entite === 'application') {
      // Rattachement / détachement d'une application à un système
      const { systemeId } = body ?? {}
      const app = await prisma.application.update({ where: { id: nid }, data: { systemeId: systemeId ? Number(systemeId) : null } })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'RATTACHEMENT_APPLICATION_SYSTEME', entityType: 'APPLICATION', details: `Application ${app.code} ${systemeId ? 'rattachée à un système' : 'détachée'}`, cible: String(app.id) },
      })
      return NextResponse.json({ id: app.id })
    }

    return NextResponse.json({ error: 'Entité inconnue' }, { status: 400 })
  } catch (error: any) {
    console.error('PATCH si-technique error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// DELETE : suppression d'un système (sans applications ni bases rattachées) ou d'une base (ADMIN_SI)
// ?entite=systeme|base&id=...
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const admin = session.user as any
    if (admin.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const entite = searchParams.get('entite')
    const id = searchParams.get('id')
    if (!id || !entite) return NextResponse.json({ error: 'Paramètres requis' }, { status: 400 })
    const nid = Number(id)

    if (entite === 'systeme') {
      const systeme = await prisma.systeme.findUnique({
        where: { id: nid },
        include: { _count: { select: { applications: true, bases: true } } },
      })
      if (!systeme) return NextResponse.json({ error: 'Système introuvable' }, { status: 404 })
      if ((systeme._count?.applications ?? 0) > 0) return NextResponse.json({ error: 'Impossible : des applications sont rattachées à ce système' }, { status: 409 })
      if ((systeme._count?.bases ?? 0) > 0) return NextResponse.json({ error: 'Impossible : des bases de données sont rattachées à ce système' }, { status: 409 })
      await prisma.systeme.delete({ where: { id: nid } })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'SUPPRESSION_SYSTEME', entityType: 'SYSTEME', details: `Système ${systeme.code} supprimé`, cible: String(systeme.id) },
      })
      return NextResponse.json({ ok: true })
    }

    if (entite === 'base') {
      const base = await prisma.baseDeDonnees.findUnique({ where: { id: nid } })
      if (!base) return NextResponse.json({ error: 'Base introuvable' }, { status: 404 })
      await prisma.baseDeDonnees.delete({ where: { id: nid } })
      await prisma.journalAudit.create({
        data: { userId: Number(admin.id), action: 'SUPPRESSION_BASE_DONNEES', entityType: 'BASE_DONNEES', details: `Base ${base.nom} supprimée`, cible: String(base.id) },
      })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Entité inconnue' }, { status: 400 })
  } catch (error: any) {
    console.error('DELETE si-technique error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
