'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SlidersHorizontal, Plus, Pencil, Trash2, Search, Lock, ListChecks } from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'
import { CATEGORIES_PARAMETRAGE } from '@/lib/parametrage'

type Valeur = {
  id: string
  categorie: string
  code: string
  libelle: string
  description: string | null
  couleur: string | null
  ordre: number
  actif: boolean
  protege: boolean
}

const GROUPES = ['SI technique', 'Référentiel applicatif', 'Conformité']
const selectCls = 'w-full h-10 rounded-md border border-input bg-background px-3 text-sm'

export default function ParametrageClient({ role }: { role: string }) {
  const [valeurs, setValeurs] = useState<Valeur[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<{ id?: string; categorie: string; code: string; libelle: string; description: string; couleur: string; ordre: number; actif: boolean; protege: boolean }>({
    categorie: '', code: '', libelle: '', description: '', couleur: '', ordre: 0, actif: true, protege: false,
  })

  const fetchData = () => {
    fetch('/api/parametrage')
      .then((r) => r.json())
      .then((d) => setValeurs(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const parCategorie = useMemo(() => {
    const map: Record<string, Valeur[]> = {}
    for (const v of valeurs) {
      if (!map[v.categorie]) map[v.categorie] = []
      map[v.categorie].push(v)
    }
    return map
  }, [valeurs])

  const openCreate = (categorie: string) => {
    setForm({ categorie, code: '', libelle: '', description: '', couleur: '', ordre: 0, actif: true, protege: false })
    setDialogOpen(true)
  }
  const openEdit = (v: Valeur) => {
    setForm({ id: v.id, categorie: v.categorie, code: v.code, libelle: v.libelle, description: v.description ?? '', couleur: v.couleur ?? '', ordre: v.ordre, actif: v.actif, protege: v.protege })
    setDialogOpen(true)
  }

  const submit = async () => {
    if (!form.libelle) { toast.error('Le libellé est requis'); return }
    if (!form.id && !form.code) { toast.error('Le code est requis'); return }
    setSaving(true)
    try {
      const method = form.id ? 'PATCH' : 'POST'
      const body = form.id
        ? { id: form.id, libelle: form.libelle, description: form.description, couleur: form.couleur, ordre: form.ordre, actif: form.actif }
        : { categorie: form.categorie, code: form.code, libelle: form.libelle, description: form.description, couleur: form.couleur, ordre: form.ordre, actif: form.actif }
      const res = await fetch('/api/parametrage', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const d = await res.json()
      if (res.ok) {
        toast.success(form.id ? 'Valeur mise à jour' : 'Valeur ajoutée')
        setDialogOpen(false)
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') } finally { setSaving(false) }
  }

  const toggleActif = async (v: Valeur) => {
    try {
      const res = await fetch('/api/parametrage', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: v.id, actif: !v.actif }) })
      const d = await res.json()
      if (res.ok) { toast.success(!v.actif ? 'Valeur activée' : 'Valeur désactivée'); fetchData() }
      else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const remove = async (v: Valeur) => {
    if (!confirm(`Supprimer la valeur « ${v.libelle} » ?`)) return
    try {
      const res = await fetch(`/api/parametrage?id=${v.id}`, { method: 'DELETE' })
      const d = await res.json()
      if (res.ok) { toast.success('Valeur supprimée'); fetchData() }
      else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const totalActives = valeurs.filter((v) => v.actif).length

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <SlidersHorizontal className="w-6 h-6 text-primary" />Paramétrage du système
            </h1>
            <p className="text-muted-foreground text-sm">Nomenclatures et modalités autorisées pour chaque variable de l’application</p>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Kpi icon={ListChecks} label="Catégories" value={CATEGORIES_PARAMETRAGE.length} color="bg-blue-100 text-blue-700" />
          <Kpi icon={SlidersHorizontal} label="Valeurs" value={valeurs.length} color="bg-indigo-100 text-indigo-700" />
          <Kpi icon={ListChecks} label="Actives" value={totalActives} color="bg-green-100 text-green-700" />
          <Kpi icon={Lock} label="Protégées" value={valeurs.filter((v) => v.protege).length} color="bg-amber-100 text-amber-700" />
        </div>
      </FadeIn>

      <FadeIn>
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Rechercher une valeur..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : (
        <Tabs defaultValue={GROUPES[0]}>
          <TabsList className="flex-wrap h-auto">
            {GROUPES.map((g) => (<TabsTrigger key={g} value={g}>{g}</TabsTrigger>))}
          </TabsList>
          {GROUPES.map((groupe) => (
            <TabsContent key={groupe} value={groupe} className="mt-4 space-y-6">
              {CATEGORIES_PARAMETRAGE.filter((c) => c.groupe === groupe).map((cat) => {
                const rows = (parCategorie[cat.categorie] ?? []).filter((v) =>
                  !search || v.libelle.toLowerCase().includes(search.toLowerCase()) || v.code.toLowerCase().includes(search.toLowerCase()))
                return (
                  <Card key={cat.categorie} className="shadow-sm">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-base">{cat.label}</h3>
                          <p className="text-xs text-muted-foreground">{cat.description}</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => openCreate(cat.categorie)}><Plus className="w-4 h-4 mr-1" />Ajouter</Button>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Libellé</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead className="w-16 text-center">Ordre</TableHead>
                            <TableHead className="w-24 text-center">Statut</TableHead>
                            <TableHead className="w-32 text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {rows.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">Aucune valeur</TableCell></TableRow>
                          ) : rows.map((v) => (
                            <TableRow key={v.id} className={v.actif ? '' : 'opacity-50'}>
                              <TableCell className="font-medium flex items-center gap-2">
                                {v.couleur ? <span className={`inline-block w-3 h-3 rounded-full ${v.couleur}`} /> : null}
                                {v.libelle}
                                {v.protege && <Lock className="w-3 h-3 text-amber-500" />}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-muted-foreground">{v.code}</TableCell>
                              <TableCell className="text-center">{v.ordre}</TableCell>
                              <TableCell className="text-center">
                                {v.actif ? <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">Active</Badge> : <Badge variant="outline" className="bg-gray-100 text-gray-500">Inactive</Badge>}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  <Button size="sm" variant="ghost" onClick={() => toggleActif(v)} title={v.actif ? 'Désactiver' : 'Activer'}>
                                    {v.actif ? 'Désactiver' : 'Activer'}
                                  </Button>
                                  <Button size="sm" variant="ghost" onClick={() => openEdit(v)} title="Modifier"><Pencil className="w-4 h-4" /></Button>
                                  {!v.protege && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(v)} title="Supprimer"><Trash2 className="w-4 h-4" /></Button>}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )
              })}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{form.id ? 'Modifier la valeur' : 'Nouvelle valeur'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Catégorie</Label>
              <Input value={CATEGORIES_PARAMETRAGE.find((c) => c.categorie === form.categorie)?.label ?? form.categorie} disabled />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Code {form.id ? '' : '*'}</Label>
                <Input value={form.code} disabled={!!form.id} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="EX_NOUVELLE_VALEUR" />
              </div>
              <div className="space-y-1">
                <Label>Ordre</Label>
                <Input type="number" value={form.ordre} onChange={(e) => setForm({ ...form, ordre: parseInt(e.target.value || '0', 10) })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Libellé *</Label>
              <Input value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} placeholder="Libellé affiché" />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
            <div className="space-y-1">
              <Label>Couleur du badge (classe optionnelle)</Label>
              <Input value={form.couleur} onChange={(e) => setForm({ ...form, couleur: e.target.value })} placeholder="ex : bg-blue-100 text-blue-700" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.actif} onChange={(e) => setForm({ ...form, actif: e.target.checked })} />Valeur active
            </label>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button onClick={submit} disabled={saving}>{saving ? '...' : form.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Kpi({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold leading-none">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
