export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const [roles, permissions, reglesSoD] = await Promise.all([
      prisma.role.findMany({
        include: { permissions: { include: { permission: true } } },
        orderBy: { nom: 'asc' },
      }),
      prisma.permission.findMany({ orderBy: { nom: 'asc' } }),
      prisma.regleSoD.findMany({ orderBy: { code: 'asc' } }),
    ])
    return NextResponse.json({ roles, permissions, reglesSoD })
  } catch (error: any) {
    console.error('GET roles error:', error)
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
    const { code, nom, description, privilegie, permissionIds } = body ?? {}
    if (!code || !nom) return NextResponse.json({ error: 'Code et nom requis' }, { status: 400 })

    const existing = await prisma.role.findUnique({ where: { code } })
    if (existing) return NextResponse.json({ error: 'Ce code existe déjà' }, { status: 400 })

    const role = await prisma.role.create({
      data: {
        code, nom, description: description || null, privilegie: !!privilegie,
        permissions: Array.isArray(permissionIds) && permissionIds.length > 0
          ? { create: permissionIds.map((pid: any) => ({ permissionId: Number(pid) })) }
          : undefined,
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'CREATION_ROLE', details: `Rôle ${nom} (${code})`, cible: String(role.id) },
    })
    return NextResponse.json(role)
  } catch (error: any) {
    console.error('POST roles error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
