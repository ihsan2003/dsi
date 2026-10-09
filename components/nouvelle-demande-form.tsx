'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FilePlus, Send } from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'

interface Props {
  userId: string
  userName: string
  userEmail: string
}

export function NouvelleDemandeForm({ userId, userName, userEmail }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [responsables, setResponsables] = useState<any[]>([])
  const [form, setForm] = useState({
    nomComplet: userName,
    fonction: '',
    structure: '',
    responsableId: '',
    application: '',
    profilDemande: '',
    niveauPrivilege: 'STANDARD',
    justification: '',
    dureeValidite: 'PERMANENTE',
    dateFinValidite: '',
  })

  useEffect(() => {
    // Fetch responsables pour le select
    fetch('/api/utilisateurs/responsables')
      .then((r) => r.json())
      .then((d) => setResponsables(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [])

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.responsableId) {
      toast.error('Veuillez sélectionner un responsable hiérarchique')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/demandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          dateFinValidite: form.dureeValidite === 'TEMPORAIRE' && form.dateFinValidite ? form.dateFinValidite : null,
        }),
      })
      if (res.ok) {
        toast.success('Demande soumise avec succès')
        router.push('/demandes')
      } else {
        const err = await res.json()
        toast.error(err?.error || 'Erreur lors de la soumission')
      }
    } catch {
      toast.error('Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <FadeIn>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
            <FilePlus className="w-6 h-6 text-primary" />
            Nouvelle demande d'habilitation
          </h1>
          <p className="text-muted-foreground text-sm">Remplissez le formulaire pour soumettre votre demande</p>
        </div>
      </FadeIn>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Informations de la demande</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom complet</Label>
                <Input value={form.nomComplet} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('nomComplet', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Fonction</Label>
                <Input value={form.fonction} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fonction', e.target.value)} placeholder="Ex: Ingénieur réseau" required />
              </div>
              <div className="space-y-2">
                <Label>Structure d'affectation</Label>
                <Input value={form.structure} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('structure', e.target.value)} placeholder="Ex: DSI / Département Infra" required />
              </div>
              <div className="space-y-2">
                <Label>Responsable hiérarchique</Label>
                <select
                  className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background"
                  value={form.responsableId}
                  onChange={(e) => handleChange('responsableId', e.target.value)}
                  required
                >
                  <option value="">Sélectionnez...</option>
                  {(responsables ?? []).map((r: any) => (
                    <option key={r?.id} value={r?.id}>{r?.name} ({r?.email})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-medium mb-4">Détails de l'accès demandé</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Application / Ressource</Label>
                  <Input value={form.application} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('application', e.target.value)} placeholder="Ex: SAP, Active Directory" required />
                </div>
                <div className="space-y-2">
                  <Label>Profil / Rôle demandé</Label>
                  <Input value={form.profilDemande} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('profilDemande', e.target.value)} placeholder="Ex: Administrateur, Lecture seule" required />
                </div>
                <div className="space-y-2">
                  <Label>Niveau de privilège</Label>
                  <select
                    className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background"
                    value={form.niveauPrivilege}
                    onChange={(e) => handleChange('niveauPrivilege', e.target.value)}
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="SENSIBLE">Sensible</option>
                    <option value="PRIVILEGIE">Privilégié</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Durée de validité</Label>
                  <select
                    className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background"
                    value={form.dureeValidite}
                    onChange={(e) => handleChange('dureeValidite', e.target.value)}
                  >
                    <option value="PERMANENTE">Permanente</option>
                    <option value="TEMPORAIRE">Temporaire</option>
                  </select>
                </div>
                {form.dureeValidite === 'TEMPORAIRE' && (
                  <div className="space-y-2">
                    <Label>Date de fin</Label>
                    <Input type="date" value={form.dateFinValidite} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('dateFinValidite', e.target.value)} required />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Justification métier</Label>
              <Textarea
                value={form.justification}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('justification', e.target.value)}
                placeholder="Expliquez pourquoi cet accès est nécessaire..."
                rows={4}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading}>
                <Send className="w-4 h-4 mr-2" />
                {loading ? 'Envoi...' : 'Soumettre la demande'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
