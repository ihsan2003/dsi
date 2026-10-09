export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { recupererTicket } from '@/lib/glpi'

// Rôles autorisés à rattacher/détacher un ticket GLPI
const ROLES_AUTORISES = ['ADMIN_SI', 'RSSI', 'RESPONSABLE']

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (!ROLES_AUTORISES.includes(user.role)) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const id = Number((await params).id)
    const body = await req.json()
    const ticketId = String(body?.ticketId ?? '').trim()
    if (!ticketId) return NextResponse.json({ error: 'Identifiant du ticket requis' }, { status: 400 })

    const demande = await prisma.demandeHabilitation.findUnique({ where: { id } })
    if (!demande) return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })

    const { ticket, simule } = await recupererTicket(ticketId)
    if (!ticket) return NextResponse.json({ error: 'Ticket GLPI introuvable' }, { status: 404 })

    const updated = await prisma.demandeHabilitation.update({
      where: { id },
      data: {
        glpiTicketId: ticket.id,
        glpiTicketTitre: ticket.titre,
        glpiTicketStatut: ticket.statut,
        glpiTicketUrl: ticket.url ?? null,
        glpiLiePar: user.id,
        glpiLieParNom: user.name ?? null,
        glpiDateLiaison: new Date(),
      },
    })
    await prisma.journalAudit.create({
      data: {
        userId: Number(user.id),
        action: 'LIAISON_TICKET_GLPI',
        details: `Ticket GLPI #${ticket.id} rattaché à la demande${simule ? ' (mode simulé)' : ''}`,
        cible: String(id),
      },
    })
    return NextResponse.json({ ok: true, simule, demande: updated })
  } catch (error: any) {
    console.error('POST glpi-link error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    if (!ROLES_AUTORISES.includes(user.role)) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })

    const id = Number((await params).id)
    const demande = await prisma.demandeHabilitation.findUnique({ where: { id } })
    if (!demande) return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })

    const ancienTicket = demande.glpiTicketId
    const updated = await prisma.demandeHabilitation.update({
      where: { id },
      data: {
        glpiTicketId: null,
        glpiTicketTitre: null,
        glpiTicketStatut: null,
        glpiTicketUrl: null,
        glpiLiePar: null,
        glpiLieParNom: null,
        glpiDateLiaison: null,
      },
    })
    await prisma.journalAudit.create({
      data: { userId: Number(user.id), action: 'DETACHEMENT_TICKET_GLPI', details: `Ticket GLPI #${ancienTicket ?? '?'} détaché de la demande`, cible: String(id) },
    })
    return NextResponse.json({ ok: true, demande: updated })
  } catch (error: any) {
    console.error('DELETE glpi-link error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
