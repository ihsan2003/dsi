'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ClipboardCheck, Plus, CheckCircle2, XCircle, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const decisionBadge: Record<string, string> = {
  EN_ATTENTE: 'bg-gray-100 text-gray-600 border-gray-200',
  CONFIRMER: 'bg-green-100 text-green-700 border-green-200',
  MODIFIER: 'bg-blue-100 text-blue-700 border-blue-200',
  REVOQUER: 'bg-red-100 text-red-700 border-red-200',
  EXCEPTION: 'bg-orange-100 text-orange-700 border-orange-200',
}

export function CampagnesClient({ role }: { role: string }) {
  const [campagnes, setCampagnes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ titre: '', perimetre: 'TOUS' })

  const fetchData = () => {
    fetch('/api/campagnes')
      .then((r) => r.json())
      .then((d) => setCampagnes(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!form.titre) { toast.error('Titre requis'); return }
    try {
      const res = await fetch('/api/campagnes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await res.json()
      if (res.ok) {
        toast.success('Campagne lancée')
        setDialogOpen(false)
        setForm({ titre: '', perimetre: 'TOUS' })
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const decider = async (ligneId: string, decision: string) => {
    let commentaire: string | undefined
    if (decision === 'REVOQUER') { commentaire = window.prompt('Motif de la révocation ?') || undefined; if (commentaire === undefined) return }
    try {
      const res = await fetch(`/api/campagnes/lignes/${ligneId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decision, commentaire }) })
      if (res.ok) { toast.success('Décision enregistrée'); fetchData() }
      else { const d = await res.json(); toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const cloturer = async (id: string) => {
    if (!window.confirm('Clôturer cette campagne ?')) return
    try {
      const res = await fetch(`/api/campagnes/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'CLOTURER' }) })
      if (res.ok) { toast.success('Campagne clôturée'); fetchData() }
    } catch { toast.error('Erreur') }
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6 text-primary" />Campagnes de certification
            </h1>
            <p className="text-muted-foreground text-sm">Revue et recertification périodique des habilitations</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Nouvelle campagne</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Lancer une campagne de certification</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Titre *</Label><Input value={form.titre} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, titre: e.target.value })} placeholder="Ex: Certification S2 2026" /></div>
                <div className="space-y-2">
                  <Label>Périmètre</Label>
                  <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={form.perimetre} onChange={(e) => setForm({ ...form, perimetre: e.target.value })}>
                    <option value="TOUS">Toutes les habilitations actives</option>
                    <option value="SENSIBLES">Accès sensibles et privilégiés</option>
                    <option value="PRIVILEGIES">Accès privilégiés uniquement</option>
                  </select>
                </div>
                <p className="text-xs text-muted-foreground">Une ligne de revue sera créée pour chaque habilitation active du périmètre.</p>
                <Button onClick={handleCreate} className="w-full">Lancer la campagne</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : campagnes.length === 0 ? (
        <Card className="shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">Aucune campagne</CardContent></Card>
      ) : (
        <div className="space-y-6">
          {campagnes.map((c: any) => {
            const lignes = c?.lignes ?? []
            const decidees = lignes.filter((l: any) => l.decision !== 'EN_ATTENTE').length
            const pct = lignes.length ? Math.round((decidees / lignes.length) * 100) : 0
            return (
              <Card key={c.id} className="shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg">{c.titre}</CardTitle>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <Badge variant="outline">{c.perimetre}</Badge>
                        <span>Début : <SafeDate date={c.dateDebut} options={{ dateStyle: 'medium' }} /></span>
                        <span>• {decidees}/{lignes.length} traitées ({pct}%)</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={c.statut === 'CLOTUREE' ? 'default' : 'outline'} className={c.statut === 'EN_COURS' ? 'bg-green-100 text-green-700 border-green-200' : ''}>{c.statut === 'CLOTUREE' ? 'Clôturée' : 'En cours'}</Badge>
                      {c.statut === 'EN_COURS' && <Button size="sm" variant="outline" onClick={() => cloturer(c.id)}><Lock className="w-4 h-4 mr-1" />Clôturer</Button>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {lignes.length === 0 ? (
                    <p className="text-muted-foreground p-6 text-sm">Aucune ligne de revue</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Bénéficiaire</TableHead>
                            <TableHead>Application</TableHead>
                            <TableHead>Profil</TableHead>
                            <TableHead>Décision</TableHead>
                            {c.statut === 'EN_COURS' && <TableHead className="text-right">Actions</TableHead>}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {lignes.map((l: any) => (
                            <TableRow key={l.id}>
                              <TableCell className="font-medium">{l?.habilitation?.beneficiaire?.name ?? '-'}</TableCell>
                              <TableCell>{l?.habilitation?.applicationLibelle ?? '-'}</TableCell>
                              <TableCell className="text-muted-foreground">{l?.habilitation?.profil ?? '-'}</TableCell>
                              <TableCell><Badge variant="outline" className={decisionBadge[l.decision] ?? ''}>{l.decision}</Badge></TableCell>
                              {c.statut === 'EN_COURS' && (
                                <TableCell className="text-right whitespace-nowrap">
                                  <Button size="sm" variant="ghost" className="text-green-600" onClick={() => decider(l.id, 'CONFIRMER')} title="Confirmer"><CheckCircle2 className="w-4 h-4" /></Button>
                                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => decider(l.id, 'REVOQUER')} title="Révoquer"><XCircle className="w-4 h-4" /></Button>
                                </TableCell>
                              )}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
