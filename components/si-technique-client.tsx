'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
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
import {
  Server, Database, Search, Plus, Pencil, Trash2, Boxes, Activity, ShieldAlert, Link2,
} from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'
import { useParametres } from '@/hooks/use-parametres'

const TYPES_SYSTEME = ['SERVEUR', 'OS', 'MIDDLEWARE', 'HYPERVISEUR', 'RESEAU', 'STOCKAGE', 'CONTENEUR']
const TYPES_BASE = ['POSTGRESQL', 'MYSQL', 'ORACLE', 'SQLSERVER', 'MONGODB', 'REDIS', 'AUTRE']
const ENVIRONNEMENTS = ['PRODUCTION', 'RECETTE', 'DEVELOPPEMENT', 'HORS_PROD']
const STATUTS = ['ACTIF', 'MAINTENANCE', 'DECOMMISSIONNE']
const CRITICITES = ['FAIBLE', 'MOYENNE', 'HAUTE', 'CRITIQUE']

const envLabel: Record<string, string> = {
  PRODUCTION: 'Production', RECETTE: 'Recette', DEVELOPPEMENT: 'Développement', HORS_PROD: 'Hors production',
}
const statutStyle: Record<string, string> = {
  ACTIF: 'bg-green-100 text-green-700',
  MAINTENANCE: 'bg-orange-100 text-orange-700',
  DECOMMISSIONNE: 'bg-gray-200 text-gray-600',
}
const critStyle: Record<string, string> = {
  FAIBLE: 'bg-slate-100 text-slate-600',
  MOYENNE: 'bg-blue-100 text-blue-700',
  HAUTE: 'bg-orange-100 text-orange-700',
  CRITIQUE: 'bg-red-100 text-red-700',
}

function Kpi({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold leading-none">{value ?? 0}</div>
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

type SystemeForm = { id?: string; code: string; nom: string; type: string; environnement: string; statut: string; hebergement: string; description: string }
type BaseForm = { id?: string; nom: string; type: string; version: string; environnement: string; criticite: string; statut: string; systemeId: string }

export function SiTechniqueClient() {
  const { data: session } = useSession() || {}
  const isAdmin = (session?.user as any)?.role === 'ADMIN_SI'
  const [data, setData] = useState<any>({ systemes: [], bases: [], applications: [], stats: {} })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [sysDialog, setSysDialog] = useState(false)
  const [baseDialog, setBaseDialog] = useState(false)
  const [sysForm, setSysForm] = useState<SystemeForm>({ code: '', nom: '', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: '', description: '' })
  const [baseForm, setBaseForm] = useState<BaseForm>({ nom: '', type: 'POSTGRESQL', version: '', environnement: 'PRODUCTION', criticite: 'MOYENNE', statut: 'ACTIF', systemeId: '' })

  const fetchData = () => {
    fetch('/api/si-technique')
      .then((r) => r.json())
      .then((d) => setData(d && !d.error ? d : { systemes: [], bases: [], applications: [], stats: {} }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const openCreateSys = () => { setSysForm({ code: '', nom: '', type: 'SERVEUR', environnement: 'PRODUCTION', statut: 'ACTIF', hebergement: '', description: '' }); setSysDialog(true) }
  const openEditSys = (s: any) => { setSysForm({ id: s.id, code: s.code, nom: s.nom, type: s.type, environnement: s.environnement ?? '', statut: s.statut, hebergement: s.hebergement ?? '', description: s.description ?? '' }); setSysDialog(true) }
  const openCreateBase = () => { setBaseForm({ nom: '', type: 'POSTGRESQL', version: '', environnement: 'PRODUCTION', criticite: 'MOYENNE', statut: 'ACTIF', systemeId: '' }); setBaseDialog(true) }
  const openEditBase = (b: any) => { setBaseForm({ id: b.id, nom: b.nom, type: b.type, version: b.version ?? '', environnement: b.environnement ?? '', criticite: b.criticite, statut: b.statut, systemeId: b.systemeId ?? '' }); setBaseDialog(true) }

  const submitSys = async () => {
    if (!sysForm.id && (!sysForm.code || !sysForm.nom)) { toast.error('Code et nom obligatoires'); return }
    if (sysForm.id && !sysForm.nom) { toast.error('Le nom est obligatoire'); return }
    try {
      const res = await fetch('/api/si-technique', {
        method: sysForm.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entite: 'systeme', ...sysForm }),
      })
      if (res.ok) { toast.success(sysForm.id ? 'Système mis à jour' : 'Système créé'); setSysDialog(false); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') }
  }

  const submitBase = async () => {
    if (!baseForm.nom) { toast.error('Le nom est obligatoire'); return }
    try {
      const res = await fetch('/api/si-technique', {
        method: baseForm.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entite: 'base', ...baseForm }),
      })
      if (res.ok) { toast.success(baseForm.id ? 'Base mise à jour' : 'Base créée'); setBaseDialog(false); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur de connexion') }
  }

  const supprimer = async (entite: string, id: string, libelle: string) => {
    if (!confirm(`Supprimer « ${libelle} » ?`)) return
    try {
      const res = await fetch(`/api/si-technique?entite=${entite}&id=${id}`, { method: 'DELETE' })
      if (res.ok) { toast.success('Supprimé'); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const rattacherApp = async (appId: string, systemeId: string) => {
    try {
      const res = await fetch('/api/si-technique', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entite: 'application', id: appId, systemeId: systemeId || null }),
      })
      if (res.ok) { toast.success('Rattachement mis à jour'); fetchData() }
      else { const e = await res.json(); toast.error(e?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const s = search.toLowerCase()
  const systemes = (data.systemes ?? []).filter((x: any) => !search || x.nom?.toLowerCase().includes(s) || x.code?.toLowerCase().includes(s) || x.type?.toLowerCase().includes(s))
  const bases = (data.bases ?? []).filter((x: any) => !search || x.nom?.toLowerCase().includes(s) || x.type?.toLowerCase().includes(s) || x.systeme?.nom?.toLowerCase().includes(s))
  const applications = data.applications ?? []
  const st = data.stats ?? {}

  const selectCls = 'w-full h-10 rounded-md border border-input bg-background px-3 text-sm'
  const { options } = useParametres()
  const optTypesSysteme = options('SYSTEME_TYPE')
  const optTypesBase = options('BDD_TYPE')
  const optEnvironnements = options('ENVIRONNEMENT')
  const optStatuts = options('STATUT_TECHNIQUE')
  const optCriticites = options('CRITICITE_TECHNIQUE')

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: '#1F3864' }}>
              <Server className="w-6 h-6" /> SI technique
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Inventaire des systèmes et bases de données du système d'information</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Rechercher..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      </FadeIn>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Kpi icon={Server} label="Systèmes" value={st.systemes} color="bg-blue-100 text-blue-700" />
        <Kpi icon={Activity} label="En production" value={st.systemesProd} color="bg-green-100 text-green-700" />
        <Kpi icon={ShieldAlert} label="En maintenance" value={st.systemesMaintenance} color="bg-orange-100 text-orange-700" />
        <Kpi icon={Database} label="Bases de données" value={st.bases} color="bg-indigo-100 text-indigo-700" />
        <Kpi icon={ShieldAlert} label="Bases critiques" value={st.basesCritiques} color="bg-red-100 text-red-700" />
        <Kpi icon={Link2} label="Applis rattachées" value={st.appsRattachees} color="bg-teal-100 text-teal-700" />
      </div>

      <Tabs defaultValue="systemes" className="w-full">
        <TabsList>
          <TabsTrigger value="systemes">Systèmes</TabsTrigger>
          <TabsTrigger value="bases">Bases de données</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
        </TabsList>

        {/* SYSTEMES */}
        <TabsContent value="systemes">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-muted-foreground">{systemes.length} système(s)</h2>
                {isAdmin && <Button size="sm" onClick={openCreateSys}><Plus className="w-4 h-4 mr-1" /> Nouveau système</Button>}
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Environnement</TableHead>
                      <TableHead>Hébergement</TableHead>
                      <TableHead>Applis</TableHead>
                      <TableHead>Bases</TableHead>
                      <TableHead>Statut</TableHead>
                      {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {systemes.length === 0 && (
                      <TableRow><TableCell colSpan={isAdmin ? 9 : 8} className="text-center text-muted-foreground py-8">Aucun système</TableCell></TableRow>
                    )}
                    {systemes.map((x: any) => (
                      <TableRow key={x.id}>
                        <TableCell className="font-mono text-xs">{x.code}</TableCell>
                        <TableCell className="font-medium">{x.nom}</TableCell>
                        <TableCell>{x.type}</TableCell>
                        <TableCell>{x.environnement ? (envLabel[x.environnement] ?? x.environnement) : '—'}</TableCell>
                        <TableCell className="text-muted-foreground">{x.hebergement || '—'}</TableCell>
                        <TableCell>{x._count?.applications ?? 0}</TableCell>
                        <TableCell>{x._count?.bases ?? 0}</TableCell>
                        <TableCell><Badge className={statutStyle[x.statut] || ''} variant="secondary">{x.statut}</Badge></TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => openEditSys(x)}><Pencil className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => supprimer('systeme', x.id, x.nom)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BASES */}
        <TabsContent value="bases">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-muted-foreground">{bases.length} base(s) de données</h2>
                {isAdmin && <Button size="sm" onClick={openCreateBase}><Plus className="w-4 h-4 mr-1" /> Nouvelle base</Button>}
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Version</TableHead>
                      <TableHead>Système hôte</TableHead>
                      <TableHead>Environnement</TableHead>
                      <TableHead>Criticité</TableHead>
                      <TableHead>Statut</TableHead>
                      {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bases.length === 0 && (
                      <TableRow><TableCell colSpan={isAdmin ? 8 : 7} className="text-center text-muted-foreground py-8">Aucune base de données</TableCell></TableRow>
                    )}
                    {bases.map((x: any) => (
                      <TableRow key={x.id}>
                        <TableCell className="font-medium">{x.nom}</TableCell>
                        <TableCell>{x.type}</TableCell>
                        <TableCell className="text-muted-foreground">{x.version || '—'}</TableCell>
                        <TableCell>{x.systeme?.nom || <span className="text-muted-foreground">—</span>}</TableCell>
                        <TableCell>{x.environnement ? (envLabel[x.environnement] ?? x.environnement) : '—'}</TableCell>
                        <TableCell><Badge className={critStyle[x.criticite] || ''} variant="secondary">{x.criticite}</Badge></TableCell>
                        <TableCell><Badge className={statutStyle[x.statut] || ''} variant="secondary">{x.statut}</Badge></TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => openEditBase(x)}><Pencil className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => supprimer('base', x.id, x.nom)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* APPLICATIONS (rattachement à un système) */}
        <TabsContent value="applications">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm text-muted-foreground">{applications.length} application(s)</h2>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Application</TableHead>
                      <TableHead>Système hôte</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.length === 0 && (
                      <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">Aucune application</TableCell></TableRow>
                    )}
                    {applications.map((a: any) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-mono text-xs">{a.code}</TableCell>
                        <TableCell className="font-medium">{a.nom}</TableCell>
                        <TableCell>
                          {isAdmin ? (
                            <select className={selectCls + ' max-w-xs'} value={a.systemeId ?? ''} onChange={(e) => rattacherApp(a.id, e.target.value)}>
                              <option value="">— Non rattachée —</option>
                              {(data.systemes ?? []).map((sys: any) => (<option key={sys.id} value={sys.id}>{sys.nom}</option>))}
                            </select>
                          ) : (
                            (data.systemes ?? []).find((sys: any) => sys.id === a.systemeId)?.nom || <span className="text-muted-foreground">— Non rattachée —</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* DIALOG SYSTEME */}
      <Dialog open={sysDialog} onOpenChange={setSysDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{sysForm.id ? 'Modifier le système' : 'Nouveau système'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Code *</Label>
              <Input value={sysForm.code} disabled={!!sysForm.id} onChange={(e) => setSysForm({ ...sysForm, code: e.target.value })} placeholder="SRV-PROD-01" />
            </div>
            <div className="space-y-1">
              <Label>Nom *</Label>
              <Input value={sysForm.nom} onChange={(e) => setSysForm({ ...sysForm, nom: e.target.value })} placeholder="Serveur applicatif principal" />
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <select className={selectCls} value={sysForm.type} onChange={(e) => setSysForm({ ...sysForm, type: e.target.value })}>
                {optTypesSysteme.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Environnement</Label>
              <select className={selectCls} value={sysForm.environnement} onChange={(e) => setSysForm({ ...sysForm, environnement: e.target.value })}>
                <option value="">—</option>
                {optEnvironnements.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Hébergement</Label>
              <Input value={sysForm.hebergement} onChange={(e) => setSysForm({ ...sysForm, hebergement: e.target.value })} placeholder="Datacenter interne / Cloud" />
            </div>
            <div className="space-y-1">
              <Label>Statut</Label>
              <select className={selectCls} value={sysForm.statut} onChange={(e) => setSysForm({ ...sysForm, statut: e.target.value })}>
                {optStatuts.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Description</Label>
              <Textarea value={sysForm.description} onChange={(e) => setSysForm({ ...sysForm, description: e.target.value })} rows={2} />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setSysDialog(false)}>Annuler</Button>
            <Button onClick={submitSys}>{sysForm.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* DIALOG BASE */}
      <Dialog open={baseDialog} onOpenChange={setBaseDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{baseForm.id ? 'Modifier la base' : 'Nouvelle base de données'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Nom *</Label>
              <Input value={baseForm.nom} onChange={(e) => setBaseForm({ ...baseForm, nom: e.target.value })} placeholder="db_rh_prod" />
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <select className={selectCls} value={baseForm.type} onChange={(e) => setBaseForm({ ...baseForm, type: e.target.value })}>
                {optTypesBase.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Version</Label>
              <Input value={baseForm.version} onChange={(e) => setBaseForm({ ...baseForm, version: e.target.value })} placeholder="15.4" />
            </div>
            <div className="space-y-1">
              <Label>Système hôte</Label>
              <select className={selectCls} value={baseForm.systemeId} onChange={(e) => setBaseForm({ ...baseForm, systemeId: e.target.value })}>
                <option value="">— Aucun —</option>
                {(data.systemes ?? []).map((sys: any) => (<option key={sys.id} value={sys.id}>{sys.nom}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Environnement</Label>
              <select className={selectCls} value={baseForm.environnement} onChange={(e) => setBaseForm({ ...baseForm, environnement: e.target.value })}>
                <option value="">—</option>
                {optEnvironnements.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Criticité</Label>
              <select className={selectCls} value={baseForm.criticite} onChange={(e) => setBaseForm({ ...baseForm, criticite: e.target.value })}>
                {optCriticites.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Statut</Label>
              <select className={selectCls} value={baseForm.statut} onChange={(e) => setBaseForm({ ...baseForm, statut: e.target.value })}>
                {optStatuts.map((t) => (<option key={t.code} value={t.code}>{t.libelle}</option>))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setBaseDialog(false)}>Annuler</Button>
            <Button onClick={submitBase}>{baseForm.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
