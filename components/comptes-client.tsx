'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Monitor, AlertTriangle, UserX, Shield, KeyRound, Plus, Ban, CheckCircle2, ServerCog, UserCircle } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

export function ComptesClient() {
  const { data: session } = useSession() || {}
  const isAdmin = (session?.user as any)?.role === 'ADMIN_SI'
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [registre, setRegistre] = useState<any>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const [newCompte, setNewCompte] = useState({ identifiant: '', libelle: '', type: 'NOMINATIF', annuaire: 'AD', titulaireId: '', systeme: '', aPrivilege: false })

  const fetchRegistre = () => {
    fetch('/api/comptes-applicatifs')
      .then((r) => r.json())
      .then((d) => setRegistre(d))
      .catch(() => {})
  }

  useEffect(() => {
    fetch('/api/comptes')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false))
    fetchRegistre()
  }, [])

  const openDialog = () => {
    setDialogOpen(true)
    if (users.length === 0) {
      fetch('/api/utilisateurs').then((r) => r.ok ? r.json() : []).then((d) => setUsers(Array.isArray(d) ? d : [])).catch(() => {})
    }
  }

  const creerCompte = async () => {
    if (!newCompte.identifiant) { toast.error('L\'identifiant est obligatoire'); return }
    try {
      const res = await fetch('/api/comptes-applicatifs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCompte, titulaireId: newCompte.titulaireId || null }),
      })
      if (res.ok) {
        toast.success('Compte créé')
        setDialogOpen(false)
        setNewCompte({ identifiant: '', libelle: '', type: 'NOMINATIF', annuaire: 'AD', titulaireId: '', systeme: '', aPrivilege: false })
        fetchRegistre()
      } else {
        const err = await res.json(); toast.error(err?.error || 'Erreur')
      }
    } catch { toast.error('Erreur de connexion') }
  }

  const majCompte = async (id: string, patch: any, msg: string) => {
    try {
      const res = await fetch('/api/comptes-applicatifs', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      })
      if (res.ok) { toast.success(msg); fetchRegistre() }
      else { const err = await res.json(); toast.error(err?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const typeLabels: Record<string, string> = { NOMINATIF: 'Nominatif', SERVICE: 'De service', GENERIQUE: 'Générique', ADMINISTRATION: 'Administration' }
  const statutStyles: Record<string, string> = { ACTIF: 'bg-green-100 text-green-700', SUSPENDU: 'bg-amber-100 text-amber-700', DESACTIVE: 'bg-red-100 text-red-700' }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <Monitor className="w-6 h-6 text-primary" />Gestion des comptes
            </h1>
            <p className="text-muted-foreground text-sm">Registre des comptes applicatifs, techniques et privilégiés du SI</p>
          </div>
          {isAdmin && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openDialog} className="gap-2"><Plus className="w-4 h-4" />Nouveau compte</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader><DialogTitle>Créer un compte</DialogTitle></DialogHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
                  <div className="space-y-1.5">
                    <Label>Identifiant *</Label>
                    <Input value={newCompte.identifiant} onChange={(e) => setNewCompte({ ...newCompte, identifiant: e.target.value })} placeholder="ex : svc-backup" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Libellé</Label>
                    <Input value={newCompte.libelle} onChange={(e) => setNewCompte({ ...newCompte, libelle: e.target.value })} placeholder="Description" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Type</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={newCompte.type} onChange={(e) => setNewCompte({ ...newCompte, type: e.target.value })}>
                      <option value="NOMINATIF">Nominatif</option>
                      <option value="SERVICE">De service</option>
                      <option value="GENERIQUE">Générique</option>
                      <option value="ADMINISTRATION">Administration</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Annuaire / Source</Label>
                    <Input value={newCompte.annuaire} onChange={(e) => setNewCompte({ ...newCompte, annuaire: e.target.value })} placeholder="AD, LDAP, Local..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Titulaire</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={newCompte.titulaireId} onChange={(e) => setNewCompte({ ...newCompte, titulaireId: e.target.value })}>
                      <option value="">— Aucun (compte non nominatif) —</option>
                      {users.map((u) => (<option key={u.id} value={u.id}>{u.name} ({u.email})</option>))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Système / Application</Label>
                    <Input value={newCompte.systeme} onChange={(e) => setNewCompte({ ...newCompte, systeme: e.target.value })} placeholder="ex : Veeam, Nutanix" />
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <input id="aPrivilege" type="checkbox" className="h-4 w-4" checked={newCompte.aPrivilege} onChange={(e) => setNewCompte({ ...newCompte, aPrivilege: e.target.checked })} />
                    <Label htmlFor="aPrivilege" className="cursor-pointer">Compte à privilèges (accès élevé)</Label>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                  <Button onClick={creerCompte}>Créer le compte</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </FadeIn>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><KeyRound className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">Total comptes</p><p className="text-2xl font-bold font-mono">{registre?.stats?.total ?? 0}</p></div>
          </div>
        </CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600"><Shield className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">Privilégiés</p><p className="text-2xl font-bold font-mono">{registre?.stats?.privilegies ?? 0}</p></div>
          </div>
        </CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600"><ServerCog className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">De service</p><p className="text-2xl font-bold font-mono">{registre?.stats?.service ?? 0}</p></div>
          </div>
        </CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600"><UserCircle className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">Génériques</p><p className="text-2xl font-bold font-mono">{registre?.stats?.generiques ?? 0}</p></div>
          </div>
        </CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><AlertTriangle className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">Orphelins</p><p className="text-2xl font-bold font-mono">{registre?.stats?.orphelins ?? 0}</p></div>
          </div>
        </CardContent></Card>
        <Card className="shadow-sm"><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gray-100 text-gray-600"><UserX className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">Désactivés</p><p className="text-2xl font-bold font-mono">{registre?.stats?.desactives ?? 0}</p></div>
          </div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="registre">
        <TabsList>
          <TabsTrigger value="registre">Registre des comptes</TabsTrigger>
          <TabsTrigger value="tous">Utilisateurs</TabsTrigger>
          <TabsTrigger value="privilegies">Accès privilégiés</TabsTrigger>
          <TabsTrigger value="inactifs">Utilisateurs inactifs</TabsTrigger>
        </TabsList>

        <TabsContent value="registre">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Identifiant</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Annuaire</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Titulaire</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Système</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Privilège</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Statut</th>
                    {isAdmin && <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>}
                  </tr></thead>
                  <tbody>
                    {!registre ? (
                      <tr><td colSpan={isAdmin ? 8 : 7} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                    ) : (registre?.comptes ?? []).length === 0 ? (
                      <tr><td colSpan={isAdmin ? 8 : 7} className="p-6 text-center text-muted-foreground">Aucun compte enregistré</td></tr>
                    ) : (registre?.comptes ?? []).map((c: any) => (
                      <tr key={c?.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4 font-mono font-medium">{c?.identifiant}{c?.libelle && <span className="block text-xs text-muted-foreground font-sans">{c.libelle}</span>}</td>
                        <td className="py-3 px-4"><Badge variant="outline" className="text-xs">{typeLabels[c?.type] ?? c?.type}</Badge></td>
                        <td className="py-3 px-4 text-muted-foreground">{c?.annuaire ?? '-'}</td>
                        <td className="py-3 px-4">{c?.titulaire?.name ?? <span className="text-amber-600 text-xs">Non nominatif</span>}</td>
                        <td className="py-3 px-4 text-muted-foreground">{c?.systeme ?? c?.application?.nom ?? '-'}</td>
                        <td className="py-3 px-4">{c?.aPrivilege ? <Badge className="text-xs bg-red-100 text-red-700 hover:bg-red-100"><Shield className="w-3 h-3 mr-1" />Privilégié</Badge> : <span className="text-xs text-muted-foreground">Standard</span>}</td>
                        <td className="py-3 px-4"><span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statutStyles[c?.statut] ?? 'bg-gray-100 text-gray-700'}`}>{c?.statut === 'ACTIF' ? 'Actif' : c?.statut === 'SUSPENDU' ? 'Suspendu' : 'Désactivé'}</span></td>
                        {isAdmin && (
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <Button size="sm" variant="ghost" className="h-8 px-2" title={c?.aPrivilege ? 'Retirer le privilège' : 'Marquer privilégié'} onClick={() => majCompte(c.id, { aPrivilege: !c.aPrivilege }, 'Privilège mis à jour')}><Shield className={`w-4 h-4 ${c?.aPrivilege ? 'text-red-600' : 'text-muted-foreground'}`} /></Button>
                              {c?.statut === 'ACTIF' ? (
                                <Button size="sm" variant="ghost" className="h-8 px-2" title="Suspendre" onClick={() => majCompte(c.id, { statut: 'SUSPENDU' }, 'Compte suspendu')}><Ban className="w-4 h-4 text-amber-600" /></Button>
                              ) : (
                                <Button size="sm" variant="ghost" className="h-8 px-2" title="Réactiver" onClick={() => majCompte(c.id, { statut: 'ACTIF' }, 'Compte réactivé')}><CheckCircle2 className="w-4 h-4 text-green-600" /></Button>
                              )}
                              {c?.statut !== 'DESACTIVE' && (
                                <Button size="sm" variant="ghost" className="h-8 px-2" title="Désactiver définitivement" onClick={() => majCompte(c.id, { statut: 'DESACTIVE' }, 'Compte désactivé')}><UserX className="w-4 h-4 text-red-600" /></Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tous">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Rôle</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Dernière connexion</th>
                  </tr></thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                    ) : (data?.comptes ?? []).map((c: any) => (
                      <tr key={c?.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4 font-medium">{c?.name ?? '-'}</td>
                        <td className="py-3 px-4">{c?.email ?? '-'}</td>
                        <td className="py-3 px-4"><Badge variant="outline" className="text-xs">{c?.role ?? '-'}</Badge></td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c?.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {c?.actif ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {c?.derniereConnexion ? <SafeDate date={c.derniereConnexion} options={{ dateStyle: 'short' }} /> : 'Jamais'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privilegies">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Utilisateur</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Application</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Niveau</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Profil</th>
                  </tr></thead>
                  <tbody>
                    {(data?.privilegies ?? []).length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">Aucun accès privilégié</td></tr>
                    ) : (data?.privilegies ?? []).map((p: any) => (
                      <tr key={p?.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4 font-medium">{p?.demandeur?.name ?? '-'}</td>
                        <td className="py-3 px-4">{p?.application ?? '-'}</td>
                        <td className="py-3 px-4"><Badge variant="outline" className="text-xs bg-red-50 text-red-700">{p?.niveauPrivilege ?? '-'}</Badge></td>
                        <td className="py-3 px-4">{p?.profilDemande ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inactifs">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Dernière connexion</th>
                  </tr></thead>
                  <tbody>
                    {(data?.inactifs ?? []).length === 0 ? (
                      <tr><td colSpan={3} className="p-6 text-center text-muted-foreground">Aucun compte inactif</td></tr>
                    ) : (data?.inactifs ?? []).map((u: any) => (
                      <tr key={u?.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4 font-medium">{u?.name ?? '-'}</td>
                        <td className="py-3 px-4">{u?.email ?? '-'}</td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {u?.derniereConnexion ? <SafeDate date={u.derniereConnexion} options={{ dateStyle: 'medium' }} /> : 'Jamais connecté'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
