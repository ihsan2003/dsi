'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Network, Building2, Users, UserCheck, UserX, Plus, Pencil, Trash2, ChevronRight, UserPlus, UserMinus, History, MapPin } from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'

type Membre = { id: string; name: string | null; email: string; role: string; fonction?: string | null }
type Unite = {
  id: string; code: string; nom: string; description?: string | null
  adresse?: string | null; longitude?: number | null; latitude?: number | null
  parentId?: string | null; responsableId?: string | null
  parent?: { code: string; nom: string } | null
  responsable?: { name: string | null; email: string } | null
  membres?: Membre[]
  _count?: { membres: number; enfants: number }
}

const roleLabels: Record<string, string> = { DEMANDEUR: 'Demandeur', RESPONSABLE: 'Responsable', RSSI: 'RSSI', ADMIN_SI: 'Admin SI' }

export function OrganisationClient() {
  const { data: session } = useSession() || {}
  const isAdmin = (session?.user as any)?.role === 'ADMIN_SI'
  const [data, setData] = useState<{ unites: Unite[]; stats: any } | null>(null)
  const [users, setUsers] = useState<any[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Unite | null>(null)
  const [form, setForm] = useState({ code: '', nom: '', description: '', parentId: '', responsableId: '', adresse: '', longitude: '', latitude: '' })
  const [manageUnit, setManageUnit] = useState<Unite | null>(null)
  const [addUserId, setAddUserId] = useState('')
  const [busy, setBusy] = useState(false)
  const [histUnit, setHistUnit] = useState<Unite | null>(null)
  const [historique, setHistorique] = useState<any[]>([])
  const [histLoading, setHistLoading] = useState(false)

  const openHistorique = async (u: Unite) => {
    setHistUnit(u)
    setHistorique([])
    setHistLoading(true)
    try {
      const d = await fetch(`/api/organisation?historiqueResponsabilite=${u.id}`).then((r) => r.json())
      setHistorique(Array.isArray(d?.historique) ? d.historique : [])
    } catch { setHistorique([]) }
    finally { setHistLoading(false) }
  }

  const fetchData = () => {
    fetch('/api/organisation').then((r) => r.json()).then((d) => setData(d)).catch(() => {})
  }

  useEffect(() => { fetchData() }, [])

  const loadUsers = () => {
    if (users.length === 0) {
      fetch('/api/utilisateurs').then((r) => r.ok ? r.json() : []).then((d) => setUsers(Array.isArray(d) ? d : [])).catch(() => {})
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ code: '', nom: '', description: '', parentId: '', responsableId: '', adresse: '', longitude: '', latitude: '' })
    loadUsers()
    setDialogOpen(true)
  }

  const openEdit = (u: Unite) => {
    setEditing(u)
    setForm({ code: u.code, nom: u.nom, description: u.description ?? '', parentId: u.parentId ?? '', responsableId: u.responsableId ?? '', adresse: u.adresse ?? '', longitude: u.longitude != null ? String(u.longitude) : '', latitude: u.latitude != null ? String(u.latitude) : '' })
    loadUsers()
    setDialogOpen(true)
  }

  const submit = async () => {
    if (!editing && (!form.code || !form.nom)) { toast.error('Code et nom obligatoires'); return }
    if (editing && !form.nom) { toast.error('Le nom est obligatoire'); return }
    try {
      const res = await fetch('/api/organisation', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing
          ? { id: editing.id, nom: form.nom, description: form.description, parentId: form.parentId || null, responsableId: form.responsableId || null, adresse: form.adresse, longitude: form.longitude, latitude: form.latitude }
          : { code: form.code, nom: form.nom, description: form.description, parentId: form.parentId || null, responsableId: form.responsableId || null, adresse: form.adresse, longitude: form.longitude, latitude: form.latitude }),
      })
      if (res.ok) {
        toast.success(editing ? 'Unité mise à jour' : 'Unité créée')
        setDialogOpen(false)
        fetchData()
      } else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') }
  }

  const openManage = (u: Unite) => {
    setManageUnit(u)
    setAddUserId('')
    loadUsers()
  }

  // Rafraîchit les données puis resynchronise l'unité en cours de gestion.
  const refreshManage = async () => {
    const d = await fetch('/api/organisation').then((r) => r.json()).catch(() => null)
    if (d) {
      setData(d)
      setManageUnit((cur) => cur ? (d.unites as Unite[]).find((x) => x.id === cur.id) ?? cur : cur)
    }
    // Recharge la liste des utilisateurs (uniteId à jour).
    fetch('/api/utilisateurs').then((r) => r.ok ? r.json() : []).then((d2) => setUsers(Array.isArray(d2) ? d2 : [])).catch(() => {})
  }

  const affecter = async (userId: string, uniteId: string) => {
    if (!userId) return
    setBusy(true)
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, uniteId }),
      })
      if (res.ok) { toast.success('Utilisateur affecté à l\'unité'); setAddUserId(''); await refreshManage() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') } finally { setBusy(false) }
  }

  const detacher = async (userId: string) => {
    setBusy(true)
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, uniteId: null }),
      })
      if (res.ok) { toast.success('Utilisateur détaché'); await refreshManage() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') } finally { setBusy(false) }
  }

  const supprimer = async (u: Unite) => {
    if (!confirm(`Supprimer l'unité « ${u.nom} » ?`)) return
    try {
      const res = await fetch(`/api/organisation?id=${u.id}`, { method: 'DELETE' })
      if (res.ok) { toast.success('Unité supprimée'); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const unites = data?.unites ?? []
  const racines = unites.filter((u) => !u.parentId)
  const enfantsDe = (id: string) => unites.filter((u) => u.parentId === id)

  const UniteCard = ({ u, niveau }: { u: Unite; niveau: number }) => (
    <div>
      <div
        className="flex items-center gap-3 py-3 px-4 rounded-lg border bg-card hover:bg-muted/40 transition-colors"
        style={{ marginLeft: niveau * 24 }}
      >
        {niveau > 0 && <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
        <div className="p-2 rounded-lg bg-primary/10 text-primary flex-shrink-0"><Building2 className="w-4 h-4" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{u.nom}</span>
            <Badge variant="outline" className="text-xs font-mono">{u.code}</Badge>
            <Badge variant="secondary" className="text-xs gap-1"><Users className="w-3 h-3" />{u._count?.membres ?? 0}</Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {u.responsable?.name ? <span className="inline-flex items-center gap-1"><UserCheck className="w-3 h-3 text-green-600" />Responsable : {u.responsable.name}</span> : <span className="inline-flex items-center gap-1 text-amber-600"><UserX className="w-3 h-3" />Sans responsable</span>}
          </p>
          {(u.adresse || u.latitude != null || u.longitude != null) && (
            <p className="text-xs text-muted-foreground truncate inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary" />
              {u.adresse ? u.adresse : ''}
              {u.latitude != null && u.longitude != null ? <span className="font-mono">{u.adresse ? ' — ' : ''}{u.latitude}, {u.longitude}</span> : null}
            </p>
          )}
        </div>
        {isAdmin && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button size="sm" variant="ghost" className="h-8 px-2" title="Gérer les membres" onClick={() => openManage(u)}><Users className="w-4 h-4 text-primary" /></Button>
            <Button size="sm" variant="ghost" className="h-8 px-2" title="Historique des responsables" onClick={() => openHistorique(u)}><History className="w-4 h-4" /></Button>
            <Button size="sm" variant="ghost" className="h-8 px-2" title="Modifier" onClick={() => openEdit(u)}><Pencil className="w-4 h-4" /></Button>
            <Button size="sm" variant="ghost" className="h-8 px-2" title="Supprimer" onClick={() => supprimer(u)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
          </div>
        )}
      </div>
      <div className="mt-2 space-y-2">
        {enfantsDe(u.id).map((c) => <UniteCard key={c.id} u={c} niveau={niveau + 1} />)}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <Network className="w-6 h-6 text-primary" />Organisation
            </h1>
            <p className="text-muted-foreground text-sm">Structure hiérarchique : entités et unités organisationnelles</p>
          </div>
          {isAdmin && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Nouvelle unité</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader><DialogTitle>{editing ? 'Modifier l\'unité' : 'Créer une unité'}</DialogTitle></DialogHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
                  <div className="space-y-1.5">
                    <Label>Code *</Label>
                    <Input value={form.code} disabled={!!editing} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="ex : DSI-RESEAU" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nom *</Label>
                    <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Nom de l'unité" />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Description</Label>
                    <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optionnel)" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Unité parente</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
                      <option value="">— Aucune (unité racine) —</option>
                      {unites.filter((u) => u.id !== editing?.id).map((u) => (<option key={u.id} value={u.id}>{u.nom}</option>))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Responsable</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.responsableId} onChange={(e) => setForm({ ...form, responsableId: e.target.value })}>
                      <option value="">— Aucun —</option>
                      {users.map((u) => (<option key={u.id} value={u.id}>{u.name} ({u.email})</option>))}
                    </select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Adresse</Label>
                    <Input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} placeholder="Adresse physique (optionnel)" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Latitude</Label>
                    <Input type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="ex : 33.5731" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Longitude</Label>
                    <Input type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="ex : -7.5898" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                  <Button onClick={submit}>{editing ? 'Enregistrer' : 'Créer l\'unité'}</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </FadeIn>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card className="shadow-sm"><CardContent className="pt-6"><div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><Building2 className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted-foreground">Unités</p><p className="text-2xl font-bold font-mono">{data?.stats?.unites ?? 0}</p></div>
        </div></CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6"><div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600"><Network className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted-foreground">Directions racines</p><p className="text-2xl font-bold font-mono">{data?.stats?.racines ?? 0}</p></div>
        </div></CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6"><div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-green-50 text-green-600"><UserCheck className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted-foreground">Avec responsable</p><p className="text-2xl font-bold font-mono">{data?.stats?.avecResponsable ?? 0}</p></div>
        </div></CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6"><div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><UserX className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted-foreground">Sans responsable</p><p className="text-2xl font-bold font-mono">{data?.stats?.sansResponsable ?? 0}</p></div>
        </div></CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6"><div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600"><Users className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted-foreground">Membres rattachés</p><p className="text-2xl font-bold font-mono">{data?.stats?.membresRattaches ?? 0}</p></div>
        </div></CardContent></Card>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-4 space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground px-1 pb-1">Organigramme</h2>
          {!data ? (
            <p className="p-6 text-center text-muted-foreground text-sm">Chargement...</p>
          ) : racines.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground text-sm">Aucune unité organisationnelle</p>
          ) : (
            racines.map((u) => <UniteCard key={u.id} u={u} niveau={0} />)
          )}
        </CardContent>
      </Card>

      {/* Gestion des membres d'une unité */}
      {/* Historique des responsables (timeline) */}
      <Dialog open={!!histUnit} onOpenChange={(o) => { if (!o) { setHistUnit(null); setHistorique([]) } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><History className="w-5 h-5 text-primary" />Historique des responsables{histUnit ? ` — ${histUnit.nom}` : ''}</DialogTitle>
          </DialogHeader>
          <div className="py-2 max-h-[60vh] overflow-y-auto">
            {histLoading ? (
              <p className="text-sm text-muted-foreground text-center py-6">Chargement…</p>
            ) : historique.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Aucun responsable enregistré pour cette unité.</p>
            ) : (
              <ol className="relative border-l border-border ml-2 space-y-4">
                {historique.map((h) => (
                  <li key={h.id} className="ml-4">
                    <span className={`absolute -left-[7px] w-3.5 h-3.5 rounded-full border-2 border-background ${h.active ? 'bg-green-500' : 'bg-slate-400'}`} />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{h.responsableNom}</span>
                      {h.active
                        ? <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-100">Responsable actuel</Badge>
                        : <Badge variant="secondary" className="text-xs">Terminée</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Du <SafeDate date={h.dateDebut} options={{ dateStyle: 'medium' }} />
                      {h.dateFin ? <> au <SafeDate date={h.dateFin} options={{ dateStyle: 'medium' }} /></> : ' — en cours'}
                    </p>
                    {h.affecteParNom ? <p className="text-xs text-muted-foreground">Affecté par : {h.affecteParNom}</p> : null}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!manageUnit} onOpenChange={(o) => { if (!o) { setManageUnit(null); setAddUserId('') } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />Membres de « {manageUnit?.nom} »
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <Label>Affecter un utilisateur à cette unité</Label>
              <div className="flex gap-2">
                <select
                  className="flex-1 h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={addUserId}
                  onChange={(e) => setAddUserId(e.target.value)}
                >
                  <option value="">— Choisir un utilisateur —</option>
                  {users
                    .filter((u) => u.uniteId !== manageUnit?.id)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}){u.unite?.nom ? ` — actuellement : ${u.unite.nom}` : ''}
                      </option>
                    ))}
                </select>
                <Button disabled={!addUserId || busy} onClick={() => manageUnit && affecter(addUserId, manageUnit.id)} className="gap-1">
                  <UserPlus className="w-4 h-4" />Affecter
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Un utilisateur ne peut appartenir qu'à une seule unité ; l'affecter ici le retire automatiquement de sa précédente unité.</p>
            </div>

            <div className="space-y-2">
              <Label>Membres actuels ({manageUnit?.membres?.length ?? 0})</Label>
              <div className="max-h-72 overflow-y-auto rounded-md border divide-y">
                {(manageUnit?.membres ?? []).length === 0 ? (
                  <p className="p-4 text-center text-muted-foreground text-sm">Aucun membre rattaché</p>
                ) : (
                  (manageUnit?.membres ?? []).map((m) => (
                    <div key={m.id} className="flex items-center gap-3 px-3 py-2">
                      <div className="p-1.5 rounded-md bg-primary/10 text-primary flex-shrink-0"><UserCheck className="w-4 h-4" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm truncate">{m.name ?? m.email}</span>
                          <Badge variant="outline" className="text-xs">{roleLabels[m.role] ?? m.role}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{m.email}{m.fonction ? ` · ${m.fonction}` : ''}</p>
                      </div>
                      <Button size="sm" variant="ghost" className="h-8 px-2" disabled={busy} title="Détacher de l'unité" onClick={() => detacher(m.id)}>
                        <UserMinus className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button variant="outline" onClick={() => { setManageUnit(null); setAddUserId('') }}>Fermer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
