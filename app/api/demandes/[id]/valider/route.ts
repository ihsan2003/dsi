export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { detecterConflitsSoD } from '@/lib/sod'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    const user = session.user as any
    const id = Number((await params).id)
    const body = await req.json()
    const { action, commentaire } = body ?? {}

    const demande = await prisma.demandeHabilitation.findUnique({ where: { id } })
    if (!demande) return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })

    let updateData: any = {}
    let auditAction = ''

    if (action === 'REJETER') {
      updateData.statut = 'REJETEE'
      if (user.role === 'RESPONSABLE') updateData.commentaireRH = commentaire
      else if (user.role === 'RSSI') updateData.commentaireRSSI = commentaire
      else if (user.role === 'ADMIN_SI') updateData.commentaireAdmin = commentaire
      auditAction = 'REJET_DEMANDE'
    } else if (action === 'VALIDER') {
      if (user.role === 'RESPONSABLE' && demande.statut === 'EN_ATTENTE_RESPONSABLE') {
        updateData.dateValidationRH = new Date()
        updateData.commentaireRH = commentaire
        if (demande.niveauPrivilege === 'SENSIBLE' || demande.niveauPrivilege === 'PRIVILEGIE') {
          updateData.statut = 'EN_ATTENTE_RSSI'
        } else {
          updateData.statut = 'EN_ATTENTE_ADMIN'
        }
        auditAction = 'VALIDATION_RESPONSABLE'
      } else if (user.role === 'RSSI' && demande.statut === 'EN_ATTENTE_RSSI') {
        updateData.dateValidationRSSI = new Date()
        updateData.commentaireRSSI = commentaire
        updateData.statut = 'EN_ATTENTE_ADMIN'
        auditAction = 'VALIDATION_RSSI'
      } else if (user.role === 'ADMIN_SI' && demande.statut === 'EN_ATTENTE_ADMIN') {
        updateData.dateAttribution = new Date()
        updateData.commentaireAdmin = commentaire
        updateData.statut = 'ATTRIBUEE'
        auditAction = 'ATTRIBUTION_ADMIN'
      } else if (user.role === 'ADMIN_SI' && demande.statut === 'ATTRIBUEE') {
        return NextResponse.json({ error: 'Demande déjà attribuée' }, { status: 400 })
      } else {
        return NextResponse.json({ error: 'Action non autorisée pour ce statut' }, { status: 403 })
      }
    } else {
      return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
    }

    // Détection SoD lors de la validation du responsable (à titre d'alerte)
    if (auditAction === 'VALIDATION_RESPONSABLE' && demande.roleId) {
      const roleCible = await prisma.role.findUnique({ where: { id: demande.roleId } })
      if (roleCible) {
        const conflits = await detecterConflitsSoD(demande.demandeurId, roleCible.code)
        if (conflits.length > 0) {
          updateData.conflitSoD = conflits
            .map((c) => `${c.code}: cumul avec ${c.roleEnConflit} (${c.traitement})`)
            .join(' | ')
        }
      }
    }

    const updated = await prisma.demandeHabilitation.update({
      where: { id },
      data: updateData,
    })

    // Création automatique de l'habilitation active lors de l'attribution
    if (auditAction === 'ATTRIBUTION_ADMIN') {
      let applicationLibelle = demande.application
      if (demande.applicationId) {
        const app = await prisma.application.findUnique({ where: { id: demande.applicationId } })
        if (app) applicationLibelle = app.nom
      }
      await prisma.habilitation.create({
        data: {
          beneficiaireId: demande.demandeurId,
          demandeId: demande.id,
          applicationId: demande.applicationId ?? undefined,
          roleId: demande.roleId ?? undefined,
          applicationLibelle,
          profil: demande.profilDemande,
          niveauPrivilege: demande.niveauPrivilege,
          attribueePar: user.id,
          attribueeParNom: user.name ?? undefined,
          dateDebut: new Date(),
          dateFin: demande.dureeValidite === 'TEMPORAIRE' ? demande.dateFinValidite ?? undefined : undefined,
          statut: 'ACTIVE',
        },
      })
    }

    await prisma.journalAudit.create({
      data: {
        userId: Number(user.id),
        action: auditAction,
        details: `${action} demande ${id} - ${commentaire || 'Aucun commentaire'}`,
        cible: String(id),
        entityType: 'DEMANDE',
      },
    })

    // Traçabilité structurée : enregistrement de l'étape d'approbation
    const decision =
      action === 'REJETER' ? 'REJETEE' : auditAction === 'ATTRIBUTION_ADMIN' ? 'ATTRIBUEE' : 'APPROUVEE'
    await prisma.approbation.upsert({
      where: { demandeId_niveau: { demandeId: id, niveau: user.role } },
      update: {
        decision,
        approbateurId: user.id,
        approbateurNom: user.name ?? undefined,
        role: user.role,
        commentaire: commentaire || undefined,
        createdAt: new Date(),
      },
      create: {
        demandeId: id,
        niveau: user.role,
        decision,
        approbateurId: user.id,
        approbateurNom: user.name ?? undefined,
        role: user.role,
        commentaire: commentaire || undefined,
      },
    })

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('Validation error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
