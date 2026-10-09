export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autoris\u00e9' }, { status: 401 })

    const responsables = await prisma.user.findMany({
      where: { role: { in: ['RESPONSABLE', 'ADMIN_SI'] }, actif: true },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(responsables)
  } catch (error: any) {
    console.error('GET responsables error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
