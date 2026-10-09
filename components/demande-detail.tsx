'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, FileText, User, Building, Shield, Calendar, Clock, CheckCircle, XCircle, AlertTriangle, Ticket, ExternalLink, Link2, Search, Unlink, Loader2 } from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'

const statutConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  EN_ATTENTE_RESPONSABLE: { label: 'En attente du responsable', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: <Clock className="w-4 h-4" /> },
  EN_ATTENTE_RSSI: { label: 'En attente du RSSI', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <Shield className="w-4 h-4" /> },
  EN_ATTENTE_ADMIN: { label: 'En attente d\'attribution', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock className="w-4 h-4" /> },
  ATTRIBUEE: { label: 'Attribuée', color: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle className="w-4 h-4" /> },
  REJETEE: { label: 'Rejetée', color: 'bg-red-100 text-red-700 border-red-200', icon: <XCircle className="w-4 h-4" /> },
}

export function DemandeDetailClient({ id, role }: { id: string; role: string }) {
  const router = useRouter()
  const [demande, setDemande] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [glpiOpen, setGlpiOpen] = useState(false)
  const [glpiQuery, setGlpiQuery] = useState('')
  const [glpiResults, setGlpiResults] = useState<any[]>([])
  const [glpiSimule, setGlpiSimule] = useState(false)
  const [glpiLoading, setGlpiLoading] = useState(false)
  const [glpiActionId, setGlpiActionId] = useState<string | null>(null)

  const peutLier = ['ADMIN_SI', 'RSSI', 'RESPONSABLE'].includes(role)

  const fetchDemande = () => {
    fetch(`/api/demandes/${id}`)
      .then((r) => r.json())
      .then((d) => setDemande(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchDemande() }, [id])

  const rechercherTickets = async (q: string) => {
    setGlpiLoading(true)
    try {
      const res = await fetch(`/api/glpi/tickets?q=${encodeURIComponent(q)}`)
      const d = await res.json()
      setGlpiResults(d?.tickets ?? [])
      setGlpiSimule(!!d?.simule)
    } catch { toast.error('Impossible d\'interroger GLPI') }
    finally { setGlpiLoading(false) }
  }

  const ouvrirRecherche = () => {
    setGlpiOpen(true)
    if (glpiResults.length === 0) rechercherTickets('')
  }

  const rattacher = async (ticketId: string) => {
    setGlpiActionId(ticketId)
    try {
      const res = await fetch(`/api/demandes/${id}/glpi-link`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId }),
      })
      const d = await res.json()
      if (res.ok) {
        toast.success(`Ticket GLPI #${ticketId} rattaché${d?.simule ? ' (mode simulé)' : ''}`)
        setGlpiOpen(false)
        fetchDemande()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
    finally { setGlpiActionId(null) }
  }

  const detacher = async () => {
    try {
      const res = await fetch(`/api/demandes/${id}/glpi-link`, { method: 'DELETE' })
      const d = await res.json()
      if (res.ok) { toast.success('Ticket GLPI détaché'); fetchDemande() }
      else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  if (loading) return <p className="text-muted-foreground">Chargement...</p>
  if (!demande) return <p className="text-destructive">Demande introuvable</p>

  const s = statutConfig[demande?.statut] ?? { label: demande?.statut ?? '-', color: 'bg-gray-100 text-gray-700', icon: null }

  const steps = [
    { label: 'Soumise', date: demande?.createdAt, done: true },
    { label: 'Validée RH', date: demande?.dateValidationRH, done: !!demande?.dateValidationRH },
    ...(demande?.niveauPrivilege !== 'STANDARD' ? [{ label: 'Validée RSSI', date: demande?.dateValidationRSSI, done: !!demande?.dateValidationRSSI }] : []),
    { label: 'Attribuée', date: demande?.dateAttribution, done: !!demande?.dateAttribution },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <FadeIn>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-1" />Retour
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-display font-bold tracking-tight">Détail de la demande</h1>
          </div>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${s.color}`}>
            {s.icon} {s.label}
          </div>
        </div>
      </FadeIn>

      {/* Timeline */}
      <Card className="shadow-sm">
        <CardHeader><CardTitle className="text-base">Progression du workflow</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-0">
            {steps.map((step: any, i: number) => (
              <div key={i} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    step.done ? 'bg-green-500 text-white' : demande?.statut === 'REJETEE' ? 'bg-red-200 text-red-600' : 'bg-muted text-muted-foreground'
                  }`}>
                    {step.done ? '✓' : i + 1}
                  </div>
                  <span className="text-xs mt-1 text-center">{step.label}</span>
                  {step.date && <span className="text-xs text-muted-foreground"><SafeDate date={step.date} options={{ dateStyle: 'short' }} /></span>}
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${step.done ? 'bg-green-500' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="w-4 h-4" />Identité du demandeur</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Nom complet</span><span className="font-medium">{demande?.nomComplet ?? '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Fonction</span><span>{demande?.fonction ?? '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Structure</span><span>{demande?.structure ?? '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Responsable</span><span>{demande?.responsable?.name ?? '-'}</span></div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4" />Détails de l'accès</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Application</span><span className="font-medium">{demande?.application ?? '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Profil</span><span>{demande?.profilDemande ?? '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Niveau</span><Badge variant="outline">{demande?.niveauPrivilege ?? '-'}</Badge></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Durée</span><span>{demande?.dureeValidite ?? '-'}</span></div>
            {demande?.dateFinValidite && <div className="flex justify-between"><span className="text-muted-foreground">Fin</span><SafeDate date={demande.dateFinValidite} options={{ dateStyle: 'medium' }} /></div>}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader><CardTitle className="text-base">Justification</CardTitle></CardHeader>
        <CardContent><p className="text-sm">{demande?.justification ?? 'Aucune justification fournie'}</p></CardContent>
      </Card>

      {/* Ticket GLPI associé */}
      <Card className="shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2"><Ticket className="w-4 h-4" />Ticket GLPI associé</CardTitle>
            {peutLier && !demande?.glpiTicketId && (
              <Dialog open={glpiOpen} onOpenChange={setGlpiOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" onClick={ouvrirRecherche}><Link2 className="w-4 h-4 mr-1.5" />Rattacher un ticket</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader><DialogTitle>Rechercher un ticket GLPI</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <form onSubmit={(e) => { e.preventDefault(); rechercherTickets(glpiQuery) }} className="flex gap-2">
                      <Input value={glpiQuery} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGlpiQuery(e.target.value)} placeholder="Mot-clé, n° de ticket ou demandeur..." />
                      <Button type="submit" disabled={glpiLoading}>{glpiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}</Button>
                    </form>
                    {glpiSimule && (
                      <div className="flex items-start gap-2 text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-md p-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>Mode simulé : GLPI n'est pas encore connecté. Ces tickets sont des exemples. Renseignez les identifiants GLPI pour interroger vos vrais tickets.</span>
                      </div>
                    )}
                    <div className="max-h-80 overflow-y-auto space-y-2">
                      {glpiLoading ? (
                        <p className="text-sm text-muted-foreground py-6 text-center">Recherche en cours...</p>
                      ) : glpiResults.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-6 text-center">Aucun ticket trouvé.</p>
                      ) : glpiResults.map((t: any) => (
                        <div key={t.id} className="flex items-start justify-between gap-3 border rounded-md p-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium">#{t.id} — {t.titre}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              <Badge variant="secondary" className="font-normal mr-2">{t.statut}</Badge>
                              {t.demandeur && <span>{t.demandeur}</span>}
                              {t.dateOuverture && <span> · {t.dateOuverture}</span>}
                            </p>
                          </div>
                          <Button size="sm" onClick={() => rattacher(t.id)} disabled={glpiActionId === t.id}>
                            {glpiActionId === t.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Rattacher'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {demande?.glpiTicketId ? (
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium flex items-center gap-2">
                  Ticket #{demande.glpiTicketId}
                  {demande.glpiTicketStatut && <Badge variant="outline">{demande.glpiTicketStatut}</Badge>}
                </p>
                {demande.glpiTicketTitre && <p className="text-sm text-muted-foreground">{demande.glpiTicketTitre}</p>}
                {demande.glpiLieParNom && (
                  <p className="text-xs text-muted-foreground">Rattaché par {demande.glpiLieParNom}{demande.glpiDateLiaison && <> le <SafeDate date={demande.glpiDateLiaison} options={{ dateStyle: 'short' }} /></>}</p>
                )}
              </div>
              <div className="flex gap-2">
                {demande.glpiTicketUrl && (
                  <a href={demande.glpiTicketUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline"><ExternalLink className="w-4 h-4 mr-1.5" />Ouvrir dans GLPI</Button>
                  </a>
                )}
                {peutLier && (
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={detacher}><Unlink className="w-4 h-4 mr-1.5" />Détacher</Button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucun ticket GLPI n'est associé à cette demande.{peutLier ? ' Utilisez « Rattacher un ticket » pour en lier un.' : ''}</p>
          )}
        </CardContent>
      </Card>

      {(demande?.commentaireRH || demande?.commentaireRSSI || demande?.commentaireAdmin) && (
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Commentaires</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {demande?.commentaireRH && <div><span className="font-medium">Responsable :</span> {demande.commentaireRH}</div>}
            {demande?.commentaireRSSI && <div><span className="font-medium">RSSI :</span> {demande.commentaireRSSI}</div>}
            {demande?.commentaireAdmin && <div><span className="font-medium">Admin SI :</span> {demande.commentaireAdmin}</div>}
          </CardContent>
        </Card>
      )}

      {Array.isArray(demande?.approbations) && demande.approbations.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Historique des approbations</CardTitle></CardHeader>
          <CardContent>
            <ol className="relative border-l border-muted-foreground/20 ml-2 space-y-5">
              {demande.approbations.map((a: any) => {
                const niveau = a?.niveau === 'RESPONSABLE' ? 'Responsable hiérarchique' : a?.niveau === 'RSSI' ? 'RSSI' : a?.niveau === 'ADMIN_SI' ? 'Administrateur SI' : a?.niveau
                const rejet = a?.decision === 'REJETEE'
                const decisionLabel = a?.decision === 'ATTRIBUEE' ? 'Attribuée' : rejet ? 'Rejetée' : 'Approuvée'
                return (
                  <li key={a?.id} className="ml-5">
                    <span className={`absolute -left-2 flex items-center justify-center w-4 h-4 rounded-full ${rejet ? 'bg-red-500' : 'bg-green-500'}`}>
                      {rejet ? <XCircle className="w-3 h-3 text-white" /> : <CheckCircle className="w-3 h-3 text-white" />}
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">{niveau}</span>
                      <Badge variant="outline" className={rejet ? 'text-red-600 border-red-200' : 'text-green-700 border-green-200'}>{decisionLabel}</Badge>
                      <span className="text-xs text-muted-foreground"><SafeDate date={a?.createdAt} options={{ dateStyle: 'medium', timeStyle: 'short' }} /></span>
                    </div>
                    {a?.approbateurNom && <p className="text-xs text-muted-foreground mt-0.5">Par {a.approbateurNom}</p>}
                    {a?.commentaire && <p className="text-sm mt-1">{a.commentaire}</p>}
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
