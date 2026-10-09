export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (user.role !== 'ADMIN_SI' && user.role !== 'RSSI') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, actif: true, derniereConnexion: true, createdAt: true, structure: true },
      orderBy: { createdAt: 'desc' },
    })

    // Comptes privilégiés
    const privilegies = await prisma.demandeHabilitation.findMany({
      where: { niveauPrivilege: { in: ['SENSIBLE', 'PRIVILEGIE'] }, statut: 'ATTRIBUEE' },
      include: { demandeur: { select: { name: true, email: true } } },
    })

    // Comptes inactifs (pas de connexion depuis 90 jours)
    const d90 = new Date()
    d90.setDate(d90.getDate() - 90)
    const inactifs = users.filter((u: any) => !u.derniereConnexion || new Date(u.derniereConnexion) < d90)

    return NextResponse.json({ comptes: users, privilegies, inactifs })
  } catch (error: any) {
    console.error('GET comptes error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
