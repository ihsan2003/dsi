'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CheckSquare, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'

const niveauColors: Record<string, string> = {
  STANDARD: 'bg-blue-100 text-blue-700',
  SENSIBLE: 'bg-orange-100 text-orange-700',
  PRIVILEGIE: 'bg-red-100 text-red-700',
}

export function ValidationClient({ role }: { role: string }) {
  const [demandes, setDemandes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [commentaires, setCommentaires] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState<string | null>(null)

  const fetchDemandes = () => {
    let statut = ''
    if (role === 'RESPONSABLE') statut = 'EN_ATTENTE_RESPONSABLE'
    else if (role === 'RSSI') statut = 'EN_ATTENTE_RSSI'
    else if (role === 'ADMIN_SI') statut = 'EN_ATTENTE_ADMIN'

    fetch(`/api/demandes?statut=${statut}`)
      .then((r) => r.json())
      .then((d) => setDemandes(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchDemandes() }, [role])

  const handleAction = async (demandeId: string, action: 'VALIDER' | 'REJETER') => {
    setProcessing(demandeId)
    try {
      const res = await fetch(`/api/demandes/${demandeId}/valider`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, commentaire: commentaires[demandeId] || '' }),
      })
      if (res.ok) {
        toast.success(action === 'VALIDER' ? 'Demande validée' : 'Demande rejetée')
        fetchDemandes()
      } else {
        const err = await res.json()
        toast.error(err?.error || 'Erreur')
      }
    } catch {
      toast.error('Erreur de connexion')
    } finally {
      setProcessing(null)
    }
  }

  const title = role === 'RESPONSABLE' ? 'Demandes à valider' : role === 'RSSI' ? 'Demandes sensibles à valider' : 'Demandes à attribuer'

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-primary" />
            {title}
          </h1>
          <p className="text-muted-foreground text-sm">Traitez les demandes en attente de votre validation</p>
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : demandes.length === 0 ? (
        <Card className="shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">Aucune demande en attente</CardContent></Card>
      ) : (
        <Stagger className="space-y-4" staggerDelay={0.08}>
          {demandes.map((d: any) => (
            <StaggerItem key={d?.id}>
              <Card className="shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-semibold text-lg">{d?.nomComplet ?? '-'}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${niveauColors[d?.niveauPrivilege] ?? 'bg-gray-100 text-gray-700'}`}>
                          {d?.niveauPrivilege ?? '-'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                        <div><span className="text-muted-foreground">Application :</span> <span className="font-medium">{d?.application ?? '-'}</span></div>
                        <div><span className="text-muted-foreground">Profil :</span> <span className="font-medium">{d?.profilDemande ?? '-'}</span></div>
                        <div><span className="text-muted-foreground">Structure :</span> {d?.structure ?? '-'}</div>
                        <div><span className="text-muted-foreground">Fonction :</span> {d?.fonction ?? '-'}</div>
                        <div><span className="text-muted-foreground">Durée :</span> {d?.dureeValidite ?? '-'}</div>
                        <div><span className="text-muted-foreground">Date :</span> <SafeDate date={d?.createdAt} options={{ dateStyle: 'medium' }} /></div>
                      </div>
                      <div className="text-sm"><span className="text-muted-foreground">Justification :</span> {d?.justification ?? '-'}</div>
                      {d?.conflitSoD && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-600" />
                          <div>
                            <p className="font-semibold">Conflit de séparation des tâches (SoD) détecté</p>
                            <p className="text-xs mt-0.5">{d.conflitSoD}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="lg:w-72 space-y-3">
                      <Textarea
                        placeholder="Commentaire (optionnel)"
                        value={commentaires[d?.id] ?? ''}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCommentaires((prev) => ({ ...prev, [d?.id]: e.target.value }))}
                        rows={2}
                        className="text-sm"
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleAction(d?.id, 'VALIDER')}
                          disabled={processing === d?.id}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          {role === 'ADMIN_SI' ? 'Attribuer' : 'Valider'}
                        </Button>
                        <Button
                          onClick={() => handleAction(d?.id, 'REJETER')}
                          disabled={processing === d?.id}
                          variant="destructive"
                          size="sm"
                          className="flex-1"
                        >
                          <XCircle className="w-4 h-4 mr-1" />Rejeter
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
