'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Database, Plus, Server, Layers, Pencil, Calendar, AlertTriangle, Code2, Activity } from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'
import { useParametres } from '@/hooks/use-parametres'
import { SafeDate } from '@/components/safe-format'

const critColor: Record<string, string> = {
  CRITIQUE: 'bg-red-100 text-red-700 border-red-200',
  ELEVEE: 'bg-orange-100 text-orange-700 border-orange-200',
  MOYENNE: 'bg-blue-100 text-blue-700 border-blue-200',
  FAIBLE: 'bg-green-100 text-green-700 border-green-200',
}

type AppForm = {
  code: string
  nom: string
  description: string
  criticite: string
  dateDebutExploitation: string
  contraintesLimites: string
  typeDeveloppement: string
  typeUtilisation: string
}

const emptyForm: AppForm = {
  code: '', nom: '', description: '', criticite: 'MOYENNE',
  dateDebutExploitation: '', contraintesLimites: '', typeDeveloppement: '', typeUtilisation: '',
}

// Convertit une date ISO renvoyée par l'API en valeur d'input date (yyyy-mm-dd), en UTC.
function toDateInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

export function ReferentielClient({ role }: { role: string }) {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<AppForm>(emptyForm)
  const [editOpen, setEditOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<AppForm>(emptyForm)
  const isAdmin = role === 'ADMIN_SI'
  const { options, labelFor, colorFor } = useParametres()

  const fetchData = () => {
    fetch('/api/referentiel')
      .then((r) => r.json())
      .then((d) => setApps(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!form.code || !form.nom) { toast.error('Code et nom requis'); return }
    try {
      const res = await fetch('/api/referentiel', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      })
      const d = await res.json()
      if (res.ok) {
        toast.success('Application ajoutée au référentiel')
        setDialogOpen(false)
        setForm(emptyForm)
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const openEdit = (a: any) => {
    setEditId(a?.id ?? null)
    setEditForm({
      code: a?.code ?? '',
      nom: a?.nom ?? '',
      description: a?.description ?? '',
      criticite: a?.criticite ?? 'MOYENNE',
      dateDebutExploitation: toDateInput(a?.dateDebutExploitation),
      contraintesLimites: a?.contraintesLimites ?? '',
      typeDeveloppement: a?.typeDeveloppement ?? '',
      typeUtilisation: a?.typeUtilisation ?? '',
    })
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editId) return
    if (!editForm.nom) { toast.error('Nom requis'); return }
    try {
      const res = await fetch('/api/referentiel', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editId, ...editForm }),
      })
      const d = await res.json()
      if (res.ok) {
        toast.success('Application mise à jour')
        setEditOpen(false)
        setEditId(null)
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  // Champs communs aux formulaires création / édition (hors code).
  const renderFields = (f: AppForm, set: (v: AppForm) => void) => (
    <>
      <div className="space-y-2"><Label>Nom *</Label><Input value={f.nom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ ...f, nom: e.target.value })} placeholder="Ex: ERP Finance" /></div>
      <div className="space-y-2"><Label>Description</Label><Textarea value={f.description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => set({ ...f, description: e.target.value })} rows={2} /></div>
      <div className="space-y-2">
        <Label>Criticité</Label>
        <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={f.criticite} onChange={(e) => set({ ...f, criticite: e.target.value })}>
          {options('CRITICITE_APPLICATION').map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
        </select>
      </div>
      <div className="space-y-2"><Label>Date début de l'exploitation</Label><Input type="date" value={f.dateDebutExploitation} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ ...f, dateDebutExploitation: e.target.value })} /></div>
      <div className="space-y-2"><Label>Contraintes et limites</Label><Textarea value={f.contraintesLimites} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => set({ ...f, contraintesLimites: e.target.value })} rows={2} placeholder="Contraintes et limites de l'application informatique" /></div>
      <div className="space-y-2">
        <Label>Développement</Label>
        <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={f.typeDeveloppement} onChange={(e) => set({ ...f, typeDeveloppement: e.target.value })}>
          <option value="">— Non précisé —</option>
          {options('DEVELOPPEMENT_TYPE').map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
        </select>
      </div>
      <div className="space-y-2">
        <Label>Utilisation</Label>
        <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={f.typeUtilisation} onChange={(e) => set({ ...f, typeUtilisation: e.target.value })}>
          <option value="">— Non précisé —</option>
          {options('UTILISATION_STATUT').map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
        </select>
      </div>
    </>
  )

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <Database className="w-6 h-6 text-primary" />Référentiel SI
            </h1>
            <p className="text-muted-foreground text-sm">Cartographie des applications et ressources du système d'information</p>
          </div>
          {isAdmin && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Nouvelle application</Button></DialogTrigger>
              <DialogContent className="max-h-[85vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Ajouter une application</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Code *</Label><Input value={form.code} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Ex: ERP-FIN" /></div>
                  {renderFields(form, setForm)}
                  <Button onClick={handleCreate} className="w-full">Ajouter</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </FadeIn>

      {isAdmin && (
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Modifier l'application {editForm.code}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              {renderFields(editForm, setEditForm)}
              <Button onClick={handleUpdate} className="w-full">Enregistrer</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : apps.length === 0 ? (
        <Card className="shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">Aucune application dans le référentiel</CardContent></Card>
      ) : (
        <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" staggerDelay={0.06}>
          {apps.map((a: any) => (
            <StaggerItem key={a?.id}>
              <Card className="shadow-sm hover:shadow-md transition-shadow h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Server className="w-4 h-4 text-primary flex-shrink-0" />
                      <CardTitle className="text-base truncate">{a?.nom}</CardTitle>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Badge variant="outline" className={critColor[a?.criticite] ?? ''}>{a?.criticite}</Badge>
                      {isAdmin && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(a)} title="Modifier">
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">{a?.code}</p>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {a?.description && <p className="text-muted-foreground">{a.description}</p>}
                  <div className="flex flex-wrap gap-2">
                    {a?.typeUtilisation && (
                      <Badge variant="outline" className={colorFor('UTILISATION_STATUT', a.typeUtilisation)}>
                        <Activity className="w-3 h-3 mr-1" />{labelFor('UTILISATION_STATUT', a.typeUtilisation)}
                      </Badge>
                    )}
                    {a?.typeDeveloppement && (
                      <Badge variant="outline" className={colorFor('DEVELOPPEMENT_TYPE', a.typeDeveloppement)}>
                        <Code2 className="w-3 h-3 mr-1" />{labelFor('DEVELOPPEMENT_TYPE', a.typeDeveloppement)}
                      </Badge>
                    )}
                  </div>
                  {a?.dateDebutExploitation && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      Exploitation depuis le <SafeDate date={a.dateDebutExploitation} locale="fr-FR" options={{ dateStyle: 'long' }} />
                    </div>
                  )}
                  {a?.contraintesLimites && (
                    <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0 text-amber-500" />
                      <span>{a.contraintesLimites}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {a?.proprietaire?.name && <span>Propriétaire : {a.proprietaire.name}</span>}
                  </div>
                  {Array.isArray(a?.ressources) && a.ressources.length > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1"><Layers className="w-3 h-3" />Ressources ({a.ressources.length})</p>
                      <div className="flex flex-wrap gap-1">
                        {a.ressources.map((r: any) => (
                          <Badge key={r.id} variant="secondary" className="text-xs font-normal">{r.nom}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground">{a?._count?.demandes ?? 0} demande(s) associée(s)</div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
