export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    // Historique des affectations d'un utilisateur : /api/utilisateurs?historique=<userId>
    const { searchParams } = new URL(req.url)
    const historiqueId = searchParams.get('historique')
    if (historiqueId) {
      const affectations = await prisma.affectationUnite.findMany({
        where: { utilisateurId: Number(historiqueId) },
        orderBy: { dateAffectation: 'desc' },
      })
      return NextResponse.json(affectations)
    }

    const users = await prisma.user.findMany({
      select: {
        id: true, name: true, email: true, role: true, structure: true, fonction: true,
        actif: true, derniereConnexion: true, createdAt: true, uniteId: true,
        unite: { select: { id: true, code: true, nom: true, entite: { select: { code: true, nom: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(users)
  } catch (error: any) {
    console.error('GET utilisateurs error:', error)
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
    const { email, password, name, role, structure, fonction } = body ?? {}

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return NextResponse.json({ error: 'Email déjà utilisé' }, { status: 409 })

    const hashed = await bcrypt.hash(password, 12)
    const newUser = await prisma.user.create({
      data: { email, password: hashed, name, role: role || 'DEMANDEUR', structure, fonction },
    })

    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: 'CREATION_UTILISATEUR', details: `Utilisateur ${email} créé avec rôle ${role}`, cible: String(newUser.id) },
    })

    return NextResponse.json({ id: newUser.id, email: newUser.email, name: newUser.name }, { status: 201 })
  } catch (error: any) {
    console.error('POST utilisateur error:', error)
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
    const { id, actif, role, structure, fonction, uniteId } = body ?? {}
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    const uid = Number(id)

    const updateData: any = {}
    if (actif !== undefined) updateData.actif = actif
    if (role) updateData.role = role
    if (fonction !== undefined) updateData.fonction = fonction

    // Affectation à une unité organisationnelle (uniteId = '' ou null pour détacher).
    // Une seule affectation active à la fois : on clôture l'affectation courante (dateRetrait)
    // et on en crée une nouvelle, tout en conservant l'historique complet.
    let uniteLabel: string | null = null
    let affectationChangee = false
    if (uniteId !== undefined) {
      const courant = await prisma.user.findUnique({ where: { id: uid }, select: { uniteId: true } })
      const ancienUniteId = courant?.uniteId ?? null
      const nouveauUniteId = uniteId ? Number(uniteId) : null

      if (nouveauUniteId) {
        const unite = await prisma.uniteOrganisationnelle.findUnique({
          where: { id: nouveauUniteId },
          select: { nom: true, entite: { select: { nom: true } } },
        })
        if (!unite) return NextResponse.json({ error: 'Unité introuvable' }, { status: 404 })
        updateData.uniteId = nouveauUniteId
        uniteLabel = unite.nom
        // Synchronise la structure textuelle sur le nom de l'unité pour cohérence applicative.
        if (structure === undefined) updateData.structure = unite.nom

        // Ne recrée pas d'entrée d'historique si l'unité est identique.
        if (ancienUniteId !== nouveauUniteId) {
          affectationChangee = true
          await prisma.affectationUnite.updateMany({
            where: { utilisateurId: uid, active: true },
            data: { active: false, dateRetrait: new Date() },
          })
          await prisma.affectationUnite.create({
            data: {
              utilisateurId: uid,
              uniteId: nouveauUniteId,
              uniteNom: unite.nom,
              entiteNom: unite.entite?.nom ?? null,
              active: true,
              affectePar: admin.id,
              affecteParNom: admin.name ?? null,
            },
          })
        }
      } else {
        updateData.uniteId = null
        if (ancienUniteId) {
          affectationChangee = true
          await prisma.affectationUnite.updateMany({
            where: { utilisateurId: uid, active: true },
            data: { active: false, dateRetrait: new Date() },
          })
        }
      }
    }
    if (structure !== undefined) updateData.structure = structure

    const updated = await prisma.user.update({ where: { id: uid }, data: updateData })

    const auditAction = actif === false ? 'DESACTIVATION_COMPTE'
      : uniteId !== undefined ? 'AFFECTATION_UNITE'
      : 'MODIFICATION_UTILISATEUR'
    const auditDetails = uniteId !== undefined
      ? (uniteLabel ? `Utilisateur ${updated.email} affecté à l'unité « ${uniteLabel} »` : `Utilisateur ${updated.email} détaché de son unité`)
      : `Utilisateur ${updated.email} modifié`
    await prisma.journalAudit.create({
      data: { userId: Number(admin.id), action: auditAction, details: auditDetails, cible: String(uid) },
    })

    return NextResponse.json({ id: updated.id, email: updated.email, actif: updated.actif })
  } catch (error: any) {
    console.error('PATCH utilisateur error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
