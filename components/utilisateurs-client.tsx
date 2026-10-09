'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Users, UserPlus, Search, UserX, UserCheck, LogOut, ArrowRightLeft, Building2, History } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

export function UtilisateursClient() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('TOUS')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'DEMANDEUR', structure: '', fonction: '' })
  const [moverUser, setMoverUser] = useState<any | null>(null)
  const [moverStructure, setMoverStructure] = useState('')
  const [jmlLoading, setJmlLoading] = useState(false)
  const [units, setUnits] = useState<any[]>([])
  const [affectUser, setAffectUser] = useState<any | null>(null)
  const [affectUniteId, setAffectUniteId] = useState('')
  const [affectLoading, setAffectLoading] = useState(false)
  const [histoUser, setHistoUser] = useState<any | null>(null)
  const [histoData, setHistoData] = useState<any[]>([])
  const [histoLoading, setHistoLoading] = useState(false)

  const fetchUsers = () => {
    fetch('/api/utilisateurs')
      .then((r) => r.json())
      .then((d) => setUsers(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchUsers()
    fetch('/api/organisation').then((r) => r.ok ? r.json() : null).then((d) => setUnits(Array.isArray(d?.unites) ? d.unites : [])).catch(() => {})
  }, [])

  const handleAffect = async () => {
    if (!affectUser) return
    setAffectLoading(true)
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: affectUser.id, uniteId: affectUniteId || null }),
      })
      if (res.ok) {
        toast.success(affectUniteId ? 'Utilisateur affecté à l\'unité' : 'Utilisateur détaché de son unité')
        setAffectUser(null); setAffectUniteId('')
        fetchUsers()
      } else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') } finally { setAffectLoading(false) }
  }

  const openHistorique = async (u: any) => {
    setHistoUser(u); setHistoData([]); setHistoLoading(true)
    try {
      const res = await fetch(`/api/utilisateurs?historique=${u.id}`)
      const d = res.ok ? await res.json() : []
      setHistoData(Array.isArray(d) ? d : [])
    } catch { toast.error('Erreur de chargement de l\'historique') } finally { setHistoLoading(false) }
  }

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error('Remplissez tous les champs obligatoires')
      return
    }
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      if (res.ok) {
        toast.success('Utilisateur créé')
        setDialogOpen(false)
        setNewUser({ name: '', email: '', password: '', role: 'DEMANDEUR', structure: '', fonction: '' })
        fetchUsers()
      } else {
        const err = await res.json()
        toast.error(err?.error || 'Erreur')
      }
    } catch {
      toast.error('Erreur de connexion')
    }
  }

  const toggleActif = async (userId: string, currentActif: boolean) => {
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, actif: !currentActif }),
      })
      if (res.ok) {
        toast.success(currentActif ? 'Compte désactivé' : 'Compte réactivé')
        fetchUsers()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const handleLeaver = async (u: any) => {
    if (!window.confirm(`Confirmer le d\u00e9part de ${u?.name} ? Toutes ses habilitations seront r\u00e9voqu\u00e9es et son compte d\u00e9sactiv\u00e9.`)) return
    setJmlLoading(true)
    try {
      const res = await fetch(`/api/utilisateurs/${u.id}/jml`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'LEAVER' }),
      })
      if (res.ok) {
        const d = await res.json()
        toast.success(`D\u00e9part trait\u00e9 : ${d?.revoquees ?? 0} habilitation(s) r\u00e9voqu\u00e9e(s)`)
        fetchUsers()
      } else {
        const err = await res.json()
        toast.error(err?.error || 'Erreur')
      }
    } catch {
      toast.error('Erreur de connexion')
    } finally {
      setJmlLoading(false)
    }
  }

  const handleMover = async () => {
    if (!moverUser || !moverStructure.trim()) {
      toast.error('Indiquez la nouvelle structure')
      return
    }
    setJmlLoading(true)
    try {
      const res = await fetch(`/api/utilisateurs/${moverUser.id}/jml`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MOVER', nouvelleStructure: moverStructure.trim() }),
      })
      if (res.ok) {
        const d = await res.json()
        toast.success(`Mutation trait\u00e9e : ${d?.suspendues ?? 0} habilitation(s) suspendue(s) pour revue`)
        setMoverUser(null)
        setMoverStructure('')
        fetchUsers()
      } else {
        const err = await res.json()
        toast.error(err?.error || 'Erreur')
      }
    } catch {
      toast.error('Erreur de connexion')
    } finally {
      setJmlLoading(false)
    }
  }

  const filtered = (users ?? []).filter((u: any) => {
    if (roleFilter !== 'TOUS' && u?.role !== roleFilter) return false
    if (!search) return true
    const s = search.toLowerCase()
    return u?.name?.toLowerCase()?.includes(s) || u?.email?.toLowerCase()?.includes(s) || u?.structure?.toLowerCase()?.includes(s) || u?.fonction?.toLowerCase()?.includes(s)
  })

  const roleLabels: Record<string, string> = { DEMANDEUR: 'Demandeur', RESPONSABLE: 'Responsable', RSSI: 'RSSI', ADMIN_SI: 'Admin SI' }

  const countBy = (r: string) => (users ?? []).filter((u: any) => u?.role === r).length
  const stats = [
    { key: 'TOUS', label: 'Total', value: (users ?? []).length },
    { key: 'DEMANDEUR', label: 'Demandeurs', value: countBy('DEMANDEUR') },
    { key: 'RESPONSABLE', label: 'Responsables', value: countBy('RESPONSABLE') },
    { key: 'RSSI', label: 'RSSI', value: countBy('RSSI') },
    { key: 'ADMIN_SI', label: 'Admins SI', value: countBy('ADMIN_SI') },
  ]

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" />Gestion des utilisateurs
            </h1>
            <p className="text-muted-foreground text-sm">Créez et gérez les comptes applicatifs</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><UserPlus className="w-4 h-4 mr-2" />Nouvel utilisateur</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Créer un utilisateur</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Nom complet *</Label><Input value={newUser.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({ ...newUser, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Email *</Label><Input type="email" value={newUser.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({ ...newUser, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Mot de passe *</Label><Input type="password" value={newUser.password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({ ...newUser, password: e.target.value })} /></div>
                <div className="space-y-2">
                  <Label>Rôle</Label>
                  <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                    <option value="DEMANDEUR">Demandeur</option>
                    <option value="RESPONSABLE">Responsable hiérarchique</option>
                    <option value="RSSI">RSSI</option>
                    <option value="ADMIN_SI">Administrateur SI</option>
                  </select>
                </div>
                <div className="space-y-2"><Label>Structure</Label><Input value={newUser.structure} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({ ...newUser, structure: e.target.value })} /></div>
                <div className="space-y-2"><Label>Fonction</Label><Input value={newUser.fonction} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewUser({ ...newUser, fonction: e.target.value })} /></div>
                <Button onClick={handleCreateUser} className="w-full">Créer</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </FadeIn>

      <FadeIn>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {stats.map((s) => (
            <button
              key={s.key}
              onClick={() => setRoleFilter(s.key)}
              className={`text-left rounded-lg border p-4 transition-colors ${roleFilter === s.key ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'bg-card hover:bg-muted/40'}`}
            >
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </button>
          ))}
        </div>
      </FadeIn>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher par nom, email, structure ou fonction..." value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} className="pl-10 max-w-xl" />
        </div>
        <p className="text-sm text-muted-foreground whitespace-nowrap">{filtered.length} utilisateur(s) affiché(s)</p>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nom</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Structure / Fonction</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Unité / Entité</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Rôle</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Statut</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Dernière connexion</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">Aucun utilisateur</td></tr>
                ) : filtered.map((u: any) => (
                  <tr key={u?.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 font-medium">{u?.name ?? '-'}</td>
                    <td className="py-3 px-4">{u?.email ?? '-'}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-foreground/90">{u?.structure ?? '-'}</div>
                      <div className="text-xs text-muted-foreground">{u?.fonction ?? '-'}</div>
                    </td>
                    <td className="py-3 px-4">
                      {u?.unite ? (
                        <div>
                          <div className="flex items-center gap-1.5 font-medium text-foreground/90"><Building2 className="w-3.5 h-3.5 text-primary" />{u.unite.nom}</div>
                          <div className="text-xs text-muted-foreground">{u.unite.entite?.nom ?? '—'}</div>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600">Non affecté</span>
                      )}
                    </td>
                    <td className="py-3 px-4"><Badge variant="outline" className="text-xs">{roleLabels[u?.role] ?? u?.role}</Badge></td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${u?.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u?.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {u?.derniereConnexion ? <SafeDate date={u.derniereConnexion} options={{ dateStyle: 'short', timeStyle: 'short' }} /> : 'Jamais'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" title={u?.actif ? 'Désactiver le compte' : 'Réactiver le compte'} onClick={() => toggleActif(u?.id, u?.actif)}>
                          {u?.actif ? <UserX className="w-4 h-4 text-red-500" /> : <UserCheck className="w-4 h-4 text-green-500" />}
                        </Button>
                        <Button variant="ghost" size="sm" title="Affecter à une unité" onClick={() => { setAffectUser(u); setAffectUniteId(u?.uniteId ?? '') }}>
                          <Building2 className="w-4 h-4 text-primary" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Historique des affectations" onClick={() => openHistorique(u)}>
                          <History className="w-4 h-4 text-slate-500" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Mutation (Mover)" disabled={jmlLoading || !u?.actif} onClick={() => { setMoverUser(u); setMoverStructure(u?.structure ?? '') }}>
                          <ArrowRightLeft className="w-4 h-4 text-amber-600" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Départ (Leaver)" disabled={jmlLoading || !u?.actif} onClick={() => handleLeaver(u)}>
                          <LogOut className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!moverUser} onOpenChange={(o) => { if (!o) { setMoverUser(null); setMoverStructure('') } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Mutation de {moverUser?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              La mutation suspend les habilitations actuelles de l'agent (pour revue) et met à jour sa structure de rattachement.
            </p>
            <div className="space-y-2">
              <Label>Nouvelle structure *</Label>
              <Input value={moverStructure} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMoverStructure(e.target.value)} placeholder="Ex : Direction Financière" />
            </div>
            <Button onClick={handleMover} disabled={jmlLoading} className="w-full">
              {jmlLoading ? 'Traitement...' : 'Confirmer la mutation'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!histoUser} onOpenChange={(o) => { if (!o) { setHistoUser(null); setHistoData([]) } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><History className="w-4 h-4 text-primary" />Historique des affectations — {histoUser?.name}</DialogTitle></DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {histoLoading ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Chargement...</p>
            ) : histoData.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Aucune affectation enregistrée pour cet utilisateur.</p>
            ) : (
              <ol className="relative border-l border-border ml-2 space-y-4">
                {histoData.map((a: any) => (
                  <li key={a.id} className="ml-4">
                    <span className={`absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full ${a.active ? 'bg-green-500' : 'bg-slate-400'}`} />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground/90 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-primary" />{a.uniteNom}</span>
                      {a.active
                        ? <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-100">Affectation active</Badge>
                        : <Badge variant="outline" className="text-xs">Terminée</Badge>}
                    </div>
                    {a.entiteNom && <div className="text-xs text-muted-foreground">Entité : {a.entiteNom}</div>}
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Du <SafeDate date={a.dateAffectation} options={{ dateStyle: 'medium' }} />
                      {a.dateRetrait ? <> au <SafeDate date={a.dateRetrait} options={{ dateStyle: 'medium' }} /></> : ' à aujourd\'hui'}
                    </div>
                    {a.affecteParNom && <div className="text-xs text-muted-foreground">Affecté par : {a.affecteParNom}</div>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!affectUser} onOpenChange={(o) => { if (!o) { setAffectUser(null); setAffectUniteId('') } }}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" />Affectation de {affectUser?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Rattachez cet utilisateur à une unité organisationnelle (et son entité). Sa structure sera synchronisée sur le nom de l'unité.</p>
            <div className="space-y-2">
              <Label>Unité organisationnelle</Label>
              <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={affectUniteId} onChange={(e) => setAffectUniteId(e.target.value)}>
                <option value="">— Aucune (non affecté) —</option>
                {units.map((u) => (<option key={u.id} value={u.id}>{u.nom}{u.entite?.nom ? ` — ${u.entite.nom}` : ''}</option>))}
              </select>
            </div>
            <Button onClick={handleAffect} disabled={affectLoading} className="w-full">
              {affectLoading ? 'Traitement...' : 'Enregistrer l\'affectation'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
