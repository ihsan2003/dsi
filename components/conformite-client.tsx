'use client'

import { useEffect, useState } from 'react'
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
  ShieldCheck, FileCheck2, AlertTriangle, Search, Plus, Pencil, Trash2, Siren, ShieldAlert, ListChecks,
} from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'
import { SafeDate } from '@/components/safe-format'
import { useParametres } from '@/hooks/use-parametres'

const CAT_REGLE = ['ACCES', 'MOT_DE_PASSE', 'TRACABILITE', 'SEGREGATION', 'CHIFFREMENT', 'SAUVEGARDE', 'PHYSIQUE', 'AUTRE']
const SEVERITES = ['FAIBLE', 'MOYENNE', 'HAUTE', 'CRITIQUE']
const STATUTS_REGLE = ['ACTIVE', 'BROUILLON', 'OBSOLETE']
const NIVEAUX_RISQUE = ['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE']
const STATUTS_RISQUE = ['OUVERTE', 'EN_TRAITEMENT', 'ACCEPTEE', 'CLOTUREE']
const TYPES_EVT = ['INCIDENT', 'ALERTE', 'TENTATIVE_INTRUSION', 'ANOMALIE_ACCES', 'MALWARE', 'FUITE_DONNEES', 'AUTRE']
const SEVERITES_EVT = ['INFO', 'FAIBLE', 'MOYENNE', 'HAUTE', 'CRITIQUE']
const STATUTS_EVT = ['NOUVEAU', 'EN_COURS', 'RESOLU', 'IGNORE']

const label: Record<string, string> = {
  ACCES: 'Contrôle d’accès', MOT_DE_PASSE: 'Mots de passe', TRACABILITE: 'Traçabilité', SEGREGATION: 'Ségrégation (SoD)',
  CHIFFREMENT: 'Chiffrement', SAUVEGARDE: 'Sauvegarde', PHYSIQUE: 'Sécurité physique', AUTRE: 'Autre',
  ACTIVE: 'Active', BROUILLON: 'Brouillon', OBSOLETE: 'Obsolète',
  OUVERTE: 'Ouverte', EN_TRAITEMENT: 'En traitement', ACCEPTEE: 'Acceptée', CLOTUREE: 'Clôturée',
  NOUVEAU: 'Nouveau', EN_COURS: 'En cours', RESOLU: 'Résolu', IGNORE: 'Ignoré',
  INCIDENT: 'Incident', ALERTE: 'Alerte', TENTATIVE_INTRUSION: 'Tentative d’intrusion', ANOMALIE_ACCES: 'Anomalie d’accès',
  MALWARE: 'Logiciel malveillant', FUITE_DONNEES: 'Fuite de données',
  FAIBLE: 'Faible', MOYENNE: 'Moyenne', MOYEN: 'Moyen', HAUTE: 'Haute', ELEVE: 'Élevé', CRITIQUE: 'Critique', INFO: 'Information',
}

const sevStyle: Record<string, string> = {
  INFO: 'bg-slate-100 text-slate-600', FAIBLE: 'bg-slate-100 text-slate-600',
  MOYENNE: 'bg-blue-100 text-blue-700', MOYEN: 'bg-blue-100 text-blue-700',
  HAUTE: 'bg-orange-100 text-orange-700', ELEVE: 'bg-orange-100 text-orange-700',
  CRITIQUE: 'bg-red-100 text-red-700',
}
const statutStyle: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700', BROUILLON: 'bg-amber-100 text-amber-700', OBSOLETE: 'bg-gray-200 text-gray-600',
  OUVERTE: 'bg-red-100 text-red-700', EN_TRAITEMENT: 'bg-orange-100 text-orange-700', ACCEPTEE: 'bg-blue-100 text-blue-700', CLOTUREE: 'bg-green-100 text-green-700',
  NOUVEAU: 'bg-red-100 text-red-700', EN_COURS: 'bg-orange-100 text-orange-700', RESOLU: 'bg-green-100 text-green-700', IGNORE: 'bg-gray-200 text-gray-600',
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

const selCls = 'w-full h-10 rounded-md border border-input bg-background px-3 text-sm'

type RegleForm = { id?: string; code: string; nom: string; description: string; categorie: string; reference: string; severite: string; statut: string }
type EvalForm = { id?: string; titre: string; description: string; cible: string; categorie: string; niveauRisque: string; probabilite: string; impact: string; mesureAttenuation: string; statut: string }
type EvtForm = { id?: string; type: string; source: string; severite: string; description: string; statut: string; utilisateurConcerne: string }

export default function ConformiteClient({ role }: { role?: string }) {
  const isAdmin = role === 'ADMIN_SI'
  const { options } = useParametres()
  const [data, setData] = useState<any>({ regles: [], evaluations: [], evenements: [], stats: {} })
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  const emptyRegle: RegleForm = { code: '', nom: '', description: '', categorie: 'ACCES', reference: '', severite: 'MOYENNE', statut: 'ACTIVE' }
  const emptyEval: EvalForm = { titre: '', description: '', cible: '', categorie: '', niveauRisque: 'MOYEN', probabilite: '', impact: '', mesureAttenuation: '', statut: 'OUVERTE' }
  const emptyEvt: EvtForm = { type: 'INCIDENT', source: '', severite: 'MOYENNE', description: '', statut: 'NOUVEAU', utilisateurConcerne: '' }

  const [regleDialog, setRegleDialog] = useState(false)
  const [regleForm, setRegleForm] = useState<RegleForm>(emptyRegle)
  const [evalDialog, setEvalDialog] = useState(false)
  const [evalForm, setEvalForm] = useState<EvalForm>(emptyEval)
  const [evtDialog, setEvtDialog] = useState(false)
  const [evtForm, setEvtForm] = useState<EvtForm>(emptyEvt)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/conformite')
      const j = await res.json()
      if (res.ok) setData(j)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  async function save(entite: string, form: any, close: () => void) {
    const method = form.id ? 'PATCH' : 'POST'
    const res = await fetch('/api/conformite', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entite, ...form }),
    })
    const j = await res.json()
    if (res.ok) {
      toast.success(form.id ? 'Modification enregistrée' : 'Création réussie')
      close()
      load()
    } else {
      toast.error(j.error || 'Erreur')
    }
  }

  async function remove(entite: string, id: string) {
    if (!confirm('Confirmer la suppression ?')) return
    const res = await fetch(`/api/conformite?entite=${entite}&id=${id}`, { method: 'DELETE' })
    const j = await res.json()
    if (res.ok) { toast.success('Suppression effectuée'); load() } else { toast.error(j.error || 'Erreur') }
  }

  const s = data.stats || {}
  const ql = q.toLowerCase()
  const regles = (data.regles || []).filter((r: any) => !ql || `${r.code} ${r.nom} ${r.reference || ''}`.toLowerCase().includes(ql))
  const evaluations = (data.evaluations || []).filter((e: any) => !ql || `${e.titre} ${e.cible || ''}`.toLowerCase().includes(ql))
  const evenements = (data.evenements || []).filter((e: any) => !ql || `${e.type} ${e.source || ''} ${e.utilisateurConcerne || ''}`.toLowerCase().includes(ql))

  return (
    <div className="p-6 space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#1F3864' }}>Conformité &amp; sécurité</h1>
            <p className="text-sm text-muted-foreground">Règles de politique (PSSI), évaluations de risque et événements de sécurité</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mt-6">
          <Kpi icon={FileCheck2} label="Règles de conformité" value={s.regles} color="bg-blue-100 text-blue-700" />
          <Kpi icon={ShieldCheck} label="Règles actives" value={s.reglesActives} color="bg-green-100 text-green-700" />
          <Kpi icon={ListChecks} label="Évaluations de risque" value={s.evaluations} color="bg-indigo-100 text-indigo-700" />
          <Kpi icon={AlertTriangle} label="Risques élevés / critiques" value={s.risquesCritiques} color="bg-red-100 text-red-700" />
          <Kpi icon={Siren} label="Événements de sécurité" value={s.evenements} color="bg-orange-100 text-orange-700" />
          <Kpi icon={ShieldAlert} label="Événements ouverts" value={s.evenementsOuverts} color="bg-amber-100 text-amber-700" />
        </div>

        <Tabs defaultValue="regles" className="mt-6">
          <TabsList>
            <TabsTrigger value="regles">Règles de conformité</TabsTrigger>
            <TabsTrigger value="risques">Évaluations de risque</TabsTrigger>
            <TabsTrigger value="evenements">Événements de sécurité</TabsTrigger>
          </TabsList>

          <TabsContent value="regles" className="mt-4">
            {isAdmin && (
              <div className="flex justify-end mb-3">
                <Button onClick={() => { setRegleForm(emptyRegle); setRegleDialog(true) }}>
                  <Plus className="w-4 h-4 mr-1" /> Nouvelle règle
                </Button>
              </div>
            )}
            <Card><CardContent className="p-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Code</TableHead><TableHead>Intitulé</TableHead><TableHead>Catégorie</TableHead>
                  <TableHead>Référence</TableHead><TableHead>Sévérité</TableHead><TableHead>Statut</TableHead>
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow></TableHeader>
                <TableBody>
                  {regles.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.code}</TableCell>
                      <TableCell className="font-medium">{r.nom}</TableCell>
                      <TableCell>{label[r.categorie] || r.categorie}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.reference || '—'}</TableCell>
                      <TableCell><Badge className={sevStyle[r.severite]} variant="secondary">{label[r.severite] || r.severite}</Badge></TableCell>
                      <TableCell><Badge className={statutStyle[r.statut]} variant="secondary">{label[r.statut] || r.statut}</Badge></TableCell>
                      {isAdmin && (
                        <TableCell className="text-right whitespace-nowrap">
                          <Button size="icon" variant="ghost" onClick={() => { setRegleForm({ id: r.id, code: r.code, nom: r.nom, description: r.description || '', categorie: r.categorie, reference: r.reference || '', severite: r.severite, statut: r.statut }); setRegleDialog(true) }}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => remove('regle', r.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {!loading && regles.length === 0 && (
                    <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center text-muted-foreground py-8">Aucune règle</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="risques" className="mt-4">
            {isAdmin && (
              <div className="flex justify-end mb-3">
                <Button onClick={() => { setEvalForm(emptyEval); setEvalDialog(true) }}>
                  <Plus className="w-4 h-4 mr-1" /> Nouvelle évaluation
                </Button>
              </div>
            )}
            <Card><CardContent className="p-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Intitulé</TableHead><TableHead>Cible</TableHead><TableHead>Niveau</TableHead>
                  <TableHead>Statut</TableHead><TableHead>Évaluateur</TableHead><TableHead>Date</TableHead>
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow></TableHeader>
                <TableBody>
                  {evaluations.map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{e.titre}</TableCell>
                      <TableCell className="text-sm">{e.cible || '—'}</TableCell>
                      <TableCell><Badge className={sevStyle[e.niveauRisque]} variant="secondary">{label[e.niveauRisque] || e.niveauRisque}</Badge></TableCell>
                      <TableCell><Badge className={statutStyle[e.statut]} variant="secondary">{label[e.statut] || e.statut}</Badge></TableCell>
                      <TableCell className="text-sm">{e.evaluateur || '—'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground"><SafeDate date={e.dateEvaluation} options={{ dateStyle: 'medium' }} /></TableCell>
                      {isAdmin && (
                        <TableCell className="text-right whitespace-nowrap">
                          <Button size="icon" variant="ghost" onClick={() => { setEvalForm({ id: e.id, titre: e.titre, description: e.description || '', cible: e.cible || '', categorie: e.categorie || '', niveauRisque: e.niveauRisque, probabilite: e.probabilite || '', impact: e.impact || '', mesureAttenuation: e.mesureAttenuation || '', statut: e.statut }); setEvalDialog(true) }}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => remove('evaluation', e.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {!loading && evaluations.length === 0 && (
                    <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center text-muted-foreground py-8">Aucune évaluation</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="evenements" className="mt-4">
            {isAdmin && (
              <div className="flex justify-end mb-3">
                <Button onClick={() => { setEvtForm(emptyEvt); setEvtDialog(true) }}>
                  <Plus className="w-4 h-4 mr-1" /> Nouvel événement
                </Button>
              </div>
            )}
            <Card><CardContent className="p-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Type</TableHead><TableHead>Source</TableHead><TableHead>Utilisateur concerné</TableHead>
                  <TableHead>Sévérité</TableHead><TableHead>Statut</TableHead><TableHead>Date</TableHead>
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow></TableHeader>
                <TableBody>
                  {evenements.map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{label[e.type] || e.type}</TableCell>
                      <TableCell className="text-sm">{e.source || '—'}</TableCell>
                      <TableCell className="text-sm">{e.utilisateurConcerne || '—'}</TableCell>
                      <TableCell><Badge className={sevStyle[e.severite]} variant="secondary">{label[e.severite] || e.severite}</Badge></TableCell>
                      <TableCell><Badge className={statutStyle[e.statut]} variant="secondary">{label[e.statut] || e.statut}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground"><SafeDate date={e.createdAt} options={{ dateStyle: 'medium', timeStyle: 'short' }} /></TableCell>
                      {isAdmin && (
                        <TableCell className="text-right whitespace-nowrap">
                          <Button size="icon" variant="ghost" onClick={() => { setEvtForm({ id: e.id, type: e.type, source: e.source || '', severite: e.severite, description: e.description || '', statut: e.statut, utilisateurConcerne: e.utilisateurConcerne || '' }); setEvtDialog(true) }}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => remove('evenement', e.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {!loading && evenements.length === 0 && (
                    <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center text-muted-foreground py-8">Aucun événement</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent></Card>
          </TabsContent>
        </Tabs>
      </FadeIn>

      {/* Dialog règle */}
      <Dialog open={regleDialog} onOpenChange={setRegleDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{regleForm.id ? 'Modifier la règle' : 'Nouvelle règle de conformité'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Code</Label><Input value={regleForm.code} onChange={(e) => setRegleForm({ ...regleForm, code: e.target.value })} placeholder="PSSI-AC-01" /></div>
            <div><Label>Référence</Label><Input value={regleForm.reference} onChange={(e) => setRegleForm({ ...regleForm, reference: e.target.value })} placeholder="Art. 12 PSSI" /></div>
            <div className="col-span-2"><Label>Intitulé</Label><Input value={regleForm.nom} onChange={(e) => setRegleForm({ ...regleForm, nom: e.target.value })} /></div>
            <div><Label>Catégorie</Label><select className={selCls} value={regleForm.categorie} onChange={(e) => setRegleForm({ ...regleForm, categorie: e.target.value })}>{options('REGLE_CATEGORIE').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Sévérité</Label><select className={selCls} value={regleForm.severite} onChange={(e) => setRegleForm({ ...regleForm, severite: e.target.value })}>{options('REGLE_SEVERITE').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Statut</Label><select className={selCls} value={regleForm.statut} onChange={(e) => setRegleForm({ ...regleForm, statut: e.target.value })}>{options('REGLE_STATUT').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div className="col-span-2"><Label>Description</Label><Textarea value={regleForm.description} onChange={(e) => setRegleForm({ ...regleForm, description: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setRegleDialog(false)}>Annuler</Button>
            <Button onClick={() => save('regle', regleForm, () => setRegleDialog(false))}>{regleForm.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog évaluation */}
      <Dialog open={evalDialog} onOpenChange={setEvalDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{evalForm.id ? 'Modifier l’évaluation' : 'Nouvelle évaluation de risque'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Label>Intitulé</Label><Input value={evalForm.titre} onChange={(e) => setEvalForm({ ...evalForm, titre: e.target.value })} /></div>
            <div><Label>Cible (ressource / appli)</Label><Input value={evalForm.cible} onChange={(e) => setEvalForm({ ...evalForm, cible: e.target.value })} /></div>
            <div><Label>Catégorie</Label><Input value={evalForm.categorie} onChange={(e) => setEvalForm({ ...evalForm, categorie: e.target.value })} placeholder="Accès, Données…" /></div>
            <div><Label>Niveau de risque</Label><select className={selCls} value={evalForm.niveauRisque} onChange={(e) => setEvalForm({ ...evalForm, niveauRisque: e.target.value })}>{options('RISQUE_NIVEAU').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Statut</Label><select className={selCls} value={evalForm.statut} onChange={(e) => setEvalForm({ ...evalForm, statut: e.target.value })}>{options('RISQUE_STATUT').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Probabilité</Label><Input value={evalForm.probabilite} onChange={(e) => setEvalForm({ ...evalForm, probabilite: e.target.value })} placeholder="Faible / Moyenne / Haute" /></div>
            <div><Label>Impact</Label><Input value={evalForm.impact} onChange={(e) => setEvalForm({ ...evalForm, impact: e.target.value })} placeholder="Faible / Moyen / Fort" /></div>
            <div className="col-span-2"><Label>Mesure d’atténuation</Label><Textarea value={evalForm.mesureAttenuation} onChange={(e) => setEvalForm({ ...evalForm, mesureAttenuation: e.target.value })} /></div>
            <div className="col-span-2"><Label>Description</Label><Textarea value={evalForm.description} onChange={(e) => setEvalForm({ ...evalForm, description: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setEvalDialog(false)}>Annuler</Button>
            <Button onClick={() => save('evaluation', evalForm, () => setEvalDialog(false))}>{evalForm.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog événement */}
      <Dialog open={evtDialog} onOpenChange={setEvtDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{evtForm.id ? 'Modifier l’événement' : 'Nouvel événement de sécurité'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Type</Label><select className={selCls} value={evtForm.type} onChange={(e) => setEvtForm({ ...evtForm, type: e.target.value })}>{options('EVENEMENT_TYPE').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Source</Label><Input value={evtForm.source} onChange={(e) => setEvtForm({ ...evtForm, source: e.target.value })} placeholder="Wazuh, SIEM, AD…" /></div>
            <div><Label>Sévérité</Label><select className={selCls} value={evtForm.severite} onChange={(e) => setEvtForm({ ...evtForm, severite: e.target.value })}>{options('EVENEMENT_SEVERITE').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div><Label>Statut</Label><select className={selCls} value={evtForm.statut} onChange={(e) => setEvtForm({ ...evtForm, statut: e.target.value })}>{options('EVENEMENT_STATUT').map((c) => <option key={c.code} value={c.code}>{c.libelle}</option>)}</select></div>
            <div className="col-span-2"><Label>Utilisateur concerné</Label><Input value={evtForm.utilisateurConcerne} onChange={(e) => setEvtForm({ ...evtForm, utilisateurConcerne: e.target.value })} /></div>
            <div className="col-span-2"><Label>Description</Label><Textarea value={evtForm.description} onChange={(e) => setEvtForm({ ...evtForm, description: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setEvtDialog(false)}>Annuler</Button>
            <Button onClick={() => save('evenement', evtForm, () => setEvtDialog(false))}>{evtForm.id ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
