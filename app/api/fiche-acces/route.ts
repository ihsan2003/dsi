export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const current = session.user as any
    if (current.role !== 'ADMIN_SI' && current.role !== 'RSSI') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    // Sans userId : liste des utilisateurs pour le sélecteur
    if (!userId) {
      const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, fonction: true, actif: true },
        orderBy: { name: 'asc' },
      })
      return NextResponse.json({ users })
    }

    const uid = Number(userId)

    // Détail complet d'un utilisateur
    const user = await prisma.user.findUnique({
      where: { id: uid },
      select: {
        id: true, name: true, email: true, role: true, fonction: true, structure: true,
        actif: true, derniereConnexion: true, createdAt: true,
        unite: { select: { code: true, nom: true, entite: { select: { code: true, nom: true } } } },
      },
    })
    if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })

    // Historique des affectations (par date)
    const affectations = await prisma.affectationUnite.findMany({
      where: { utilisateurId: uid },
      orderBy: { dateAffectation: 'desc' },
    })

    // Habilitations (rôles applicatifs attribués)
    const habilitations = await prisma.habilitation.findMany({
      where: { beneficiaireId: uid },
      orderBy: { dateDebut: 'desc' },
    })

    // Historique des connexions (adresse IP publique)
    const connexions = await prisma.historiqueConnexion.findMany({
      where: { utilisateurId: uid },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    // Rôles applicatifs distincts issus des habilitations ACTIVES, avec leurs permissions
    const roleIds = Array.from(
      new Set(
        habilitations
          .filter((h) => h.statut === 'ACTIVE' && h.roleId)
          .map((h) => h.roleId as number)
      )
    )
    const roles = roleIds.length
      ? await prisma.role.findMany({
          where: { id: { in: roleIds } },
          include: { permissions: { include: { permission: true } } },
        })
      : []

    // Permissions distinctes agrégées à partir des rôles actifs
    const permMap = new Map<number, { code: string; nom: string; action: string; roles: string[] }>()
    for (const r of roles) {
      for (const rp of r.permissions) {
        const p = rp.permission
        const existing = permMap.get(p.id)
        if (existing) {
          if (!existing.roles.includes(r.nom)) existing.roles.push(r.nom)
        } else {
          permMap.set(p.id, { code: p.code, nom: p.nom, action: p.action, roles: [r.nom] })
        }
      }
    }
    const permissions = Array.from(permMap.values()).sort((a, b) => a.nom.localeCompare(b.nom))

    return NextResponse.json({
      user,
      affectations,
      habilitations,
      connexions,
      roles: roles.map((r) => ({
        id: r.id, code: r.code, nom: r.nom, description: r.description, privilegie: r.privilegie,
        permissions: r.permissions.map((rp) => ({ code: rp.permission.code, nom: rp.permission.nom, action: rp.permission.action })),
      })),
      permissions,
    })
  } catch (error: any) {
    console.error('GET fiche-acces error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
