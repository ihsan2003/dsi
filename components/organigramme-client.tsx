'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  Workflow, Building2, Users, UserCheck, UserX, Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  UserPlus, UserMinus, History, MapPin, Maximize2, Minimize2
} from 'lucide-react'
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

// Classe visuelle d'un noeud selon son code (couleurs inspirees de l'organigramme officiel).
function classify(u: Unite): { label: string; box: string } {
  const c = (u.code || '').toUpperCase()
  if (c === 'DIR') return { label: 'Direction', box: 'bg-slate-500 text-white border-slate-600' }
  if (c === 'DIR-ADJ') return { label: 'Direction Adjointe', box: 'bg-violet-500 text-white border-violet-600' }
  if (c.startsWith('SD-')) return { label: 'Sous-direction', box: 'bg-amber-200 text-amber-950 border-amber-400' }
  if (c.startsWith('DIV-')) return { label: 'Division', box: 'bg-violet-200 text-violet-950 border-violet-400' }
  if (c.startsWith('SRV-')) return { label: 'Service', box: 'bg-slate-100 text-slate-800 border-slate-300' }
  if (c.startsWith('REG-')) return { label: 'Region', box: 'bg-amber-200 text-amber-950 border-amber-400' }
  if (c.startsWith('PROV-')) return { label: 'Province/Prefecture', box: 'bg-slate-100 text-slate-800 border-slate-300' }
  if (c === 'INSP') return { label: 'Inspection', box: 'bg-amber-200 text-amber-950 border-amber-400' }
  if (c === 'DR' || c === 'DR-PROV') return { label: 'Directions Regionales', box: 'bg-amber-200 text-amber-950 border-amber-400' }
  return { label: 'Unite', box: 'bg-slate-100 text-slate-800 border-slate-300' }
}

export function OrganigrammeClient() {
  const { data: session } = useSession() || {}
  const isAdmin = (session?.user as any)?.role === 'ADMIN_SI'
  const [data, setData] = useState<{ unites: Unite[]; stats: any } | null>(null)
  const [users, setUsers] = useState<any[]>([])
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  // Detail (clic sur un noeud)
  const [detailUnit, setDetailUnit] = useState<Unite | null>(null)
  const [detailHist, setDetailHist] = useState<any[]>([])
  const [detailHistLoading, setDetailHistLoading] = useState(false)

  // Creation / edition
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Unite | null>(null)
  const [form, setForm] = useState({ code: '', nom: '', description: '', parentId: '', responsableId: '', adresse: '', longitude: '', latitude: '' })

  // Gestion des membres
  const [manageUnit, setManageUnit] = useState<Unite | null>(null)
  const [addUserId, setAddUserId] = useState('')
  const [busy, setBusy] = useState(false)

  const fetchData = () => {
    fetch('/api/organisation').then((r) => r.json()).then((d) => setData(d)).catch(() => {})
  }
  useEffect(() => { fetchData() }, [])

  const unites = data?.unites ?? []
  const racines = useMemo(() => unites.filter((u) => !u.parentId), [unites])
  const enfantsMap = useMemo(() => {
    const m = new Map<string, Unite[]>()
    for (const u of unites) {
      if (!u.parentId) continue
      const arr = m.get(u.parentId) ?? []
      arr.push(u)
      m.set(u.parentId, arr)
    }
    for (const arr of m.values()) arr.sort((a, b) => a.nom.localeCompare(b.nom))
    return m
  }, [unites])
  const enfantsDe = (id: string) => enfantsMap.get(id) ?? []

  // Repli par defaut des noeuds a fort branchement (> 6 enfants directs) pour garder l'arbre lisible.
  // Exception : la Direction Adjointe reste depliee pour laisser visibles ses divisions/services directs (dont DIV-SID).
  useEffect(() => {
    if (unites.length === 0) return
    const codeParId = new Map<string, string>()
    for (const u of unites) codeParId.set(u.id, u.code)
    const toujoursDeplie = new Set(['DIR-ADJ'])
    const init = new Set<string>()
    for (const [pid, arr] of enfantsMap.entries()) {
      if (arr.length > 6 && !toujoursDeplie.has(codeParId.get(pid) ?? '')) init.add(pid)
    }
    setCollapsed(init)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unites.length])

  const toggle = (id: string) => {
    setCollapsed((prev) => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }
  const toutDeplier = () => setCollapsed(new Set())
  const toutReplier = () => {
    const all = new Set<string>()
    for (const [pid, arr] of enfantsMap.entries()) if (arr.length > 0) all.add(pid)
    // garde les racines depliees
    for (const r of racines) all.delete(r.id)
    setCollapsed(all)
  }

  const loadUsers = () => {
    if (users.length === 0) {
      fetch('/api/utilisateurs').then((r) => r.ok ? r.json() : []).then((d) => setUsers(Array.isArray(d) ? d : [])).catch(() => {})
    }
  }

  const openDetail = async (u: Unite) => {
    setDetailUnit(u)
    setDetailHist([])
    setDetailHistLoading(true)
    try {
      const d = await fetch(`/api/organisation?historiqueResponsabilite=${u.id}`).then((r) => r.json())
      setDetailHist(Array.isArray(d?.historique) ? d.historique : [])
    } catch { setDetailHist([]) }
    finally { setDetailHistLoading(false) }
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
        toast.success(editing ? 'Unite mise a jour' : 'Unite creee')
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
  const refreshManage = async () => {
    const d = await fetch('/api/organisation').then((r) => r.json()).catch(() => null)
    if (d) {
      setData(d)
      setManageUnit((cur) => cur ? (d.unites as Unite[]).find((x) => x.id === cur.id) ?? cur : cur)
    }
    fetch('/api/utilisateurs').then((r) => r.ok ? r.json() : []).then((d2) => setUsers(Array.isArray(d2) ? d2 : [])).catch(() => {})
  }
  const affecter = async (userId: string, uniteId: string) => {
    if (!userId) return
    setBusy(true)
    try {
      const res = await fetch('/api/utilisateurs', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: userId, uniteId }) })
      if (res.ok) { toast.success('Utilisateur affecte a l\'unite'); setAddUserId(''); await refreshManage() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') } finally { setBusy(false) }
  }
  const detacher = async (userId: string) => {
    setBusy(true)
    try {
      const res = await fetch('/api/utilisateurs', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: userId, uniteId: null }) })
      if (res.ok) { toast.success('Utilisateur detache'); await refreshManage() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') } finally { setBusy(false) }
  }
  const supprimer = async (u: Unite) => {
    if (!confirm(`Supprimer l'unite « ${u.nom} » ?`)) return
    try {
      const res = await fetch(`/api/organisation?id=${u.id}`, { method: 'DELETE' })
      if (res.ok) { toast.success('Unite supprimee'); setDetailUnit(null); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  // Rendu recursif d'un noeud de l'arbre.
  const renderNode = (u: Unite) => {
    const kids = enfantsDe(u.id)
    const hasKids = kids.length > 0
    const isCollapsed = collapsed.has(u.id)
    const cls = classify(u)
    return (
      <li key={u.id}>
        <div className={`orgchart-node ${cls.box}`} onClick={() => openDetail(u)} title="Voir les details">
          <div className="text-[11px] font-semibold leading-tight break-words">{u.nom}</div>
          <div className="mt-1 flex items-center justify-center gap-1 flex-wrap">
            <span className="text-[9px] font-mono opacity-80">{u.code}</span>
            <span className="inline-flex items-center gap-0.5 text-[9px] opacity-90"><Users className="w-2.5 h-2.5" />{u._count?.membres ?? 0}</span>
            {u.responsableId
              ? <UserCheck className="w-2.5 h-2.5 text-green-700" />
              : <UserX className="w-2.5 h-2.5 text-red-500" />}
          </div>
          {hasKids && (
            <button
              onClick={(e) => { e.stopPropagation(); toggle(u.id) }}
              className="mt-1 inline-flex items-center gap-0.5 text-[9px] font-medium px-1.5 py-0.5 rounded bg-black/10 hover:bg-black/20 transition-colors"
              title={isCollapsed ? 'Deplier' : 'Replier'}
            >
              {isCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              {kids.length}
            </button>
          )}
        </div>
        {hasKids && !isCollapsed && (
          <ul>{kids.map((c) => renderNode(c))}</ul>
        )}
      </li>
    )
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <Workflow className="w-6 h-6 text-primary" />Organigramme
            </h1>
            <p className="text-muted-foreground text-sm">Organigramme hierarchique interactif — cliquez sur une unite pour voir ses details</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" className="gap-2" onClick={toutDeplier}><Maximize2 className="w-4 h-4" />Tout deplier</Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={toutReplier}><Minimize2 className="w-4 h-4" />Tout replier</Button>
            {isAdmin && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Nouvelle unite</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader><DialogTitle>{editing ? 'Modifier l\'unite' : 'Creer une unite'}</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
                    <div className="space-y-1.5">
                      <Label>Code *</Label>
                      <Input value={form.code} disabled={!!editing} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="ex : DSI-RESEAU" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Nom *</Label>
                      <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Nom de l'unite" />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Description</Label>
                      <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optionnel)" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Unite parente</Label>
                      <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
                        <option value="">— Aucune (unite racine) —</option>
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
                    <Button onClick={submit}>{editing ? 'Enregistrer' : 'Creer l\'unite'}</Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </FadeIn>

      {/* Legende */}
      <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-500 border border-slate-600" />Direction</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-violet-500 border border-violet-600" />Direction adjointe</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-200 border border-amber-400" />Sous-direction / regionale</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-violet-200 border border-violet-400" />Division</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-100 border border-slate-300" />Service / province</span>
        <span className="inline-flex items-center gap-1.5"><UserCheck className="w-3 h-3 text-green-600" />Avec responsable</span>
        <span className="inline-flex items-center gap-1.5"><UserX className="w-3 h-3 text-red-500" />Sans responsable</span>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-2">
          {!data ? (
            <p className="p-6 text-center text-muted-foreground text-sm">Chargement...</p>
          ) : racines.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground text-sm">Aucune unite organisationnelle</p>
          ) : (
            <div className="orgchart-scroll">
              <ul className="orgchart">
                {racines.map((u) => renderNode(u))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail d'une unite (clic sur un noeud) */}
      <Dialog open={!!detailUnit} onOpenChange={(o) => { if (!o) { setDetailUnit(null); setDetailHist([]) } }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 flex-wrap">
              <Building2 className="w-5 h-5 text-primary" />{detailUnit?.nom}
            </DialogTitle>
          </DialogHeader>
          {detailUnit && (
            <div className="space-y-4 py-1 text-sm">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono text-xs">{detailUnit.code}</Badge>
                <Badge variant="secondary" className="text-xs">{classify(detailUnit).label}</Badge>
                {detailUnit.parent?.nom && <Badge variant="outline" className="text-xs">Rattachee a : {detailUnit.parent.nom}</Badge>}
              </div>
              {detailUnit.description && <p className="text-muted-foreground">{detailUnit.description}</p>}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border p-2">
                  <p className="text-xs text-muted-foreground">Membres</p>
                  <p className="font-bold font-mono">{detailUnit._count?.membres ?? 0}</p>
                </div>
                <div className="rounded-lg border p-2">
                  <p className="text-xs text-muted-foreground">Sous-unites</p>
                  <p className="font-bold font-mono">{detailUnit._count?.enfants ?? 0}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {detailUnit.responsable?.name
                  ? <span className="inline-flex items-center gap-1 text-green-700"><UserCheck className="w-4 h-4" />Responsable : {detailUnit.responsable.name}</span>
                  : <span className="inline-flex items-center gap-1 text-amber-600"><UserX className="w-4 h-4" />Sans responsable</span>}
              </div>
              {(detailUnit.adresse || detailUnit.latitude != null || detailUnit.longitude != null) && (
                <p className="inline-flex items-center gap-1 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary" />
                  {detailUnit.adresse ? detailUnit.adresse : ''}
                  {detailUnit.latitude != null && detailUnit.longitude != null ? <span className="font-mono">{detailUnit.adresse ? ' — ' : ''}{detailUnit.latitude}, {detailUnit.longitude}</span> : null}
                </p>
              )}

              {/* Membres */}
              <div className="space-y-1.5">
                <p className="font-medium flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" />Membres ({detailUnit.membres?.length ?? 0})</p>
                <div className="max-h-40 overflow-y-auto rounded-md border divide-y">
                  {(detailUnit.membres ?? []).length === 0 ? (
                    <p className="p-3 text-center text-muted-foreground text-xs">Aucun membre rattache</p>
                  ) : (detailUnit.membres ?? []).map((m) => (
                    <div key={m.id} className="flex items-center gap-2 px-3 py-1.5">
                      <div className="p-1 rounded bg-primary/10 text-primary flex-shrink-0"><UserCheck className="w-3.5 h-3.5" /></div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-medium truncate">{m.name ?? m.email}</span>
                        <span className="text-xs text-muted-foreground"> · {roleLabels[m.role] ?? m.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Historique des responsables */}
              <div className="space-y-1.5">
                <p className="font-medium flex items-center gap-1.5"><History className="w-4 h-4 text-primary" />Historique des responsables</p>
                {detailHistLoading ? (
                  <p className="text-xs text-muted-foreground py-2">Chargement…</p>
                ) : detailHist.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-2">Aucun responsable enregistre pour cette unite.</p>
                ) : (
                  <ol className="relative border-l border-border ml-2 space-y-3">
                    {detailHist.map((h) => (
                      <li key={h.id} className="ml-4">
                        <span className={`absolute -left-[7px] w-3.5 h-3.5 rounded-full border-2 border-background ${h.active ? 'bg-green-500' : 'bg-slate-400'}`} />
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-xs">{h.responsableNom}</span>
                          {h.active
                            ? <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-100">Responsable actuel</Badge>
                            : <Badge variant="secondary" className="text-xs">Terminee</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Du <SafeDate date={h.dateDebut} options={{ dateStyle: 'medium' }} />
                          {h.dateFin ? <> au <SafeDate date={h.dateFin} options={{ dateStyle: 'medium' }} /></> : ' — en cours'}
                        </p>
                        {h.affecteParNom ? <p className="text-xs text-muted-foreground">Affecte par : {h.affecteParNom}</p> : null}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {isAdmin && (
                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t">
                  <Button size="sm" variant="outline" className="gap-1" onClick={() => { const u = detailUnit; setDetailUnit(null); openManage(u) }}><Users className="w-4 h-4" />Gerer les membres</Button>
                  <Button size="sm" variant="outline" className="gap-1" onClick={() => { const u = detailUnit; setDetailUnit(null); openEdit(u) }}><Pencil className="w-4 h-4" />Modifier</Button>
                  <Button size="sm" variant="outline" className="gap-1 text-red-600 hover:text-red-600" onClick={() => detailUnit && supprimer(detailUnit)}><Trash2 className="w-4 h-4" />Supprimer</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Gestion des membres */}
      <Dialog open={!!manageUnit} onOpenChange={(o) => { if (!o) { setManageUnit(null); setAddUserId('') } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />Membres de « {manageUnit?.nom} »
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <Label>Affecter un utilisateur a cette unite</Label>
              <div className="flex gap-2">
                <select className="flex-1 h-10 rounded-md border border-input bg-background px-3 text-sm" value={addUserId} onChange={(e) => setAddUserId(e.target.value)}>
                  <option value="">— Choisir un utilisateur —</option>
                  {users.filter((u) => u.uniteId !== manageUnit?.id).map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email}){u.unite?.nom ? ` — actuellement : ${u.unite.nom}` : ''}</option>
                  ))}
                </select>
                <Button disabled={!addUserId || busy} onClick={() => manageUnit && affecter(addUserId, manageUnit.id)} className="gap-1">
                  <UserPlus className="w-4 h-4" />Affecter
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Un utilisateur ne peut appartenir qu'a une seule unite ; l'affecter ici le retire automatiquement de sa precedente unite.</p>
            </div>
            <div className="space-y-2">
              <Label>Membres actuels ({manageUnit?.membres?.length ?? 0})</Label>
              <div className="max-h-72 overflow-y-auto rounded-md border divide-y">
                {(manageUnit?.membres ?? []).length === 0 ? (
                  <p className="p-4 text-center text-muted-foreground text-sm">Aucun membre rattache</p>
                ) : (manageUnit?.membres ?? []).map((m) => (
                  <div key={m.id} className="flex items-center gap-3 px-3 py-2">
                    <div className="p-1.5 rounded-md bg-primary/10 text-primary flex-shrink-0"><UserCheck className="w-4 h-4" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm truncate">{m.name ?? m.email}</span>
                        <Badge variant="outline" className="text-xs">{roleLabels[m.role] ?? m.role}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{m.email}{m.fonction ? ` · ${m.fonction}` : ''}</p>
                    </div>
                    <Button size="sm" variant="ghost" className="h-8 px-2" disabled={busy} title="Detacher de l'unite" onClick={() => detacher(m.id)}>
                      <UserMinus className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                ))}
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
