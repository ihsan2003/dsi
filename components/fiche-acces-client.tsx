'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  IdCard, Search, Building2, KeyRound, ShieldCheck, ListChecks, History,
  Mail, UserCircle, CheckCircle2, XCircle, Globe, Monitor,
} from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const roleLabels: Record<string, string> = {
  DEMANDEUR: 'Demandeur',
  RESPONSABLE: 'Responsable hiérarchique',
  RSSI: 'RSSI',
  ADMIN_SI: 'Administrateur SI',
}
const roleStyle: Record<string, string> = {
  DEMANDEUR: 'bg-slate-100 text-slate-700',
  RESPONSABLE: 'bg-blue-100 text-blue-700',
  RSSI: 'bg-orange-100 text-orange-700',
  ADMIN_SI: 'bg-[#1F3864]/10 text-[#1F3864]',
}
const habStatutStyle: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  REVOQUEE: 'bg-red-100 text-red-700',
  EXPIREE: 'bg-gray-200 text-gray-600',
  SUSPENDUE: 'bg-amber-100 text-amber-700',
}
const habStatutLabel: Record<string, string> = {
  ACTIVE: 'Active', REVOQUEE: 'Révoquée', EXPIREE: 'Expirée', SUSPENDUE: 'Suspendue',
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

export function FicheAccesClient() {
  const [users, setUsers] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [selectedId, setSelectedId] = useState<string>('')
  const [detail, setDetail] = useState<any | null>(null)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingDetail, setLoadingDetail] = useState(false)

  useEffect(() => {
    fetch('/api/fiche-acces')
      .then((r) => r.json())
      .then((d) => setUsers(Array.isArray(d?.users) ? d.users : []))
      .catch(() => {})
      .finally(() => setLoadingList(false))
  }, [])

  useEffect(() => {
    if (!selectedId) { setDetail(null); return }
    setLoadingDetail(true)
    fetch(`/api/fiche-acces?userId=${selectedId}`)
      .then((r) => r.json())
      .then((d) => setDetail(d?.error ? null : d))
      .catch(() => setDetail(null))
      .finally(() => setLoadingDetail(false))
  }, [selectedId])

  const filtered = users.filter((u) => {
    const s = q.toLowerCase()
    return (
      (u.name ?? '').toLowerCase().includes(s) ||
      (u.email ?? '').toLowerCase().includes(s) ||
      (u.fonction ?? '').toLowerCase().includes(s)
    )
  })

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <FadeIn>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1F3864]/10 flex items-center justify-center">
            <IdCard className="w-6 h-6 text-[#1F3864]" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-[#1F3864]">Fiche d’accès utilisateur</h1>
            <p className="text-sm text-muted-foreground">Historique des affectations, rôles et permissions par utilisateur</p>
          </div>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne sélection */}
        <FadeIn className="lg:col-span-1">
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <UserCircle className="w-4 h-4" /> Utilisateurs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
              </div>
              <div className="max-h-[560px] overflow-y-auto space-y-1 -mx-2 px-2">
                {loadingList && <p className="text-sm text-muted-foreground py-6 text-center">Chargement…</p>}
                {!loadingList && filtered.length === 0 && (
                  <p className="text-sm text-muted-foreground py-6 text-center">Aucun utilisateur</p>
                )}
                {filtered.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedId(u.id)}
                    className={`w-full text-left rounded-lg px-3 py-2 transition-colors border ${
                      selectedId === u.id
                        ? 'bg-[#1F3864]/10 border-[#1F3864]/30'
                        : 'border-transparent hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm truncate">{u.name ?? '—'}</span>
                      <Badge variant="secondary" className={`text-[10px] ${roleStyle[u.role] ?? ''}`}>
                        {roleLabels[u.role] ?? u.role}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Colonne détail */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedId && (
            <Card className="shadow-sm">
              <CardContent className="py-20 text-center text-muted-foreground">
                <IdCard className="w-10 h-10 mx-auto mb-3 opacity-40" />
                Sélectionnez un utilisateur pour afficher sa fiche d’accès.
              </CardContent>
            </Card>
          )}

          {selectedId && loadingDetail && (
            <Card className="shadow-sm"><CardContent className="py-20 text-center text-muted-foreground">Chargement de la fiche…</CardContent></Card>
          )}

          {selectedId && !loadingDetail && detail && (
            <>
              {/* En-tête identité */}
              <FadeIn>
                <Card className="shadow-sm">
                  <CardContent className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-[#1F3864]/10 flex items-center justify-center">
                          <UserCircle className="w-8 h-8 text-[#1F3864]" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-[#1F3864]">{detail.user.name ?? '—'}</h2>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" /> <span suppressHydrationWarning>{detail.user.email}</span>
                          </p>
                          {detail.user.fonction && <p className="text-sm text-muted-foreground">{detail.user.fonction}</p>}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={roleStyle[detail.user.role] ?? ''}>{roleLabels[detail.user.role] ?? detail.user.role}</Badge>
                        {detail.user.actif
                          ? <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Compte actif</span>
                          : <span className="text-xs text-red-600 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Compte désactivé</span>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5 pt-4 border-t text-sm">
                      <div>
                        <div className="text-xs text-muted-foreground">Unité actuelle</div>
                        <div className="font-medium">{detail.user.unite?.nom ?? <span className="text-amber-600">Non affecté</span>}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Entité</div>
                        <div className="font-medium">{detail.user.unite?.entite?.nom ?? '—'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Dernière connexion</div>
                        <div className="font-medium">
                          {detail.user.derniereConnexion
                            ? <SafeDate date={detail.user.derniereConnexion} options={{ dateStyle: 'medium', timeStyle: 'short' }} />
                            : 'Jamais'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>

              {/* KPI */}
              <FadeIn>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <Kpi icon={History} label="Affectations" value={detail.affectations.length} color="bg-blue-100 text-blue-700" />
                  <Kpi icon={Globe} label="Connexions" value={detail.connexions?.length ?? 0} color="bg-cyan-100 text-cyan-700" />
                  <Kpi icon={KeyRound} label="Habilitations" value={detail.habilitations.length} color="bg-indigo-100 text-indigo-700" />
                  <Kpi icon={ShieldCheck} label="Rôles actifs" value={detail.roles.length} color="bg-green-100 text-green-700" />
                  <Kpi icon={ListChecks} label="Permissions" value={detail.permissions.length} color="bg-[#1F3864]/10 text-[#1F3864]" />
                </div>
              </FadeIn>

              {/* Onglets */}
              <FadeIn>
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <Tabs defaultValue="affectations">
                      <TabsList className="grid grid-cols-2 lg:grid-cols-5 w-full">
                        <TabsTrigger value="affectations">Affectations</TabsTrigger>
                        <TabsTrigger value="connexions">Connexions</TabsTrigger>
                        <TabsTrigger value="habilitations">Habilitations</TabsTrigger>
                        <TabsTrigger value="roles">Rôles</TabsTrigger>
                        <TabsTrigger value="permissions">Permissions</TabsTrigger>
                      </TabsList>

                      {/* Historique des affectations */}
                      <TabsContent value="affectations" className="mt-4">
                        {detail.affectations.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-8 text-center">Aucune affectation enregistrée.</p>
                        ) : (
                          <ol className="relative border-l-2 border-muted ml-3 space-y-5">
                            {detail.affectations.map((a: any) => (
                              <li key={a.id} className="ml-5">
                                <span className={`absolute -left-[9px] w-4 h-4 rounded-full border-2 border-white ${a.active ? 'bg-green-500' : 'bg-slate-400'}`} />
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold">{a.uniteNom}</span>
                                  {a.entiteNom && <span className="text-sm text-muted-foreground">— {a.entiteNom}</span>}
                                  {a.active
                                    ? <Badge className="bg-green-100 text-green-700">Affectation active</Badge>
                                    : <Badge variant="secondary">Terminée</Badge>}
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  Du <SafeDate date={a.dateAffectation} options={{ dateStyle: 'medium' }} />
                                  {' '}
                                  {a.dateRetrait
                                    ? <>au <SafeDate date={a.dateRetrait} options={{ dateStyle: 'medium' }} /></>
                                    : 'à aujourd’hui'}
                                </div>
                                {a.affecteParNom && (
                                  <div className="text-xs text-muted-foreground mt-0.5">Affecté par {a.affecteParNom}</div>
                                )}
                              </li>
                            ))}
                          </ol>
                        )}
                      </TabsContent>

                      {/* Historique des connexions */}
                      <TabsContent value="connexions" className="mt-4">
                        {(!detail.connexions || detail.connexions.length === 0) ? (
                          <p className="text-sm text-muted-foreground py-8 text-center">Aucune connexion enregistrée pour le moment.</p>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date et heure</TableHead>
                                <TableHead>Adresse IP publique</TableHead>
                                <TableHead>Appareil / navigateur</TableHead>
                                <TableHead>Résultat</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {detail.connexions.map((c: any) => (
                                <TableRow key={c.id}>
                                  <TableCell><SafeDate date={c.createdAt} options={{ dateStyle: 'medium', timeStyle: 'short' }} /></TableCell>
                                  <TableCell className="font-mono text-sm flex items-center gap-1.5">
                                    <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                                    <span suppressHydrationWarning>{c.adresseIp ?? 'Inconnue'}</span>
                                  </TableCell>
                                  <TableCell className="max-w-[280px] truncate text-sm text-muted-foreground" title={c.userAgent ?? ''}>
                                    <span className="flex items-center gap-1.5"><Monitor className="w-3.5 h-3.5 shrink-0" />{c.userAgent ?? '—'}</span>
                                  </TableCell>
                                  <TableCell>
                                    {c.succes
                                      ? <Badge className="bg-green-100 text-green-700">Réussie</Badge>
                                      : <Badge className="bg-red-100 text-red-700">Échouée</Badge>}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </TabsContent>

                      {/* Habilitations */}
                      <TabsContent value="habilitations" className="mt-4">
                        {detail.habilitations.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-8 text-center">Aucune habilitation.</p>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Application</TableHead>
                                <TableHead>Profil</TableHead>
                                <TableHead>Niveau</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Début</TableHead>
                                <TableHead>Fin</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {detail.habilitations.map((h: any) => (
                                <TableRow key={h.id}>
                                  <TableCell className="font-medium">{h.applicationLibelle}</TableCell>
                                  <TableCell>{h.profil}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className={h.niveauPrivilege === 'PRIVILEGIE' ? 'bg-orange-100 text-orange-700' : ''}>
                                      {h.niveauPrivilege === 'PRIVILEGIE' ? 'Privilégié' : 'Standard'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell><Badge className={habStatutStyle[h.statut] ?? ''}>{habStatutLabel[h.statut] ?? h.statut}</Badge></TableCell>
                                  <TableCell><SafeDate date={h.dateDebut} options={{ dateStyle: 'medium' }} /></TableCell>
                                  <TableCell>{h.dateFin ? <SafeDate date={h.dateFin} options={{ dateStyle: 'medium' }} /> : '—'}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </TabsContent>

                      {/* Rôles actifs */}
                      <TabsContent value="roles" className="mt-4 space-y-3">
                        {detail.roles.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-8 text-center">Aucun rôle applicatif actif rattaché aux habilitations.</p>
                        ) : (
                          detail.roles.map((r: any) => (
                            <div key={r.id} className="rounded-lg border p-4">
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-semibold flex items-center gap-2">
                                  <ShieldCheck className="w-4 h-4 text-[#1F3864]" /> {r.nom}
                                  <span className="text-xs text-muted-foreground font-normal">({r.code})</span>
                                </div>
                                {r.privilegie && <Badge className="bg-orange-100 text-orange-700">Privilégié</Badge>}
                              </div>
                              {r.description && <p className="text-sm text-muted-foreground mt-1">{r.description}</p>}
                              {r.permissions.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-3">
                                  {r.permissions.map((p: any) => (
                                    <Badge key={p.code} variant="secondary" className="font-normal">{p.nom}</Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </TabsContent>

                      {/* Permissions agrégées */}
                      <TabsContent value="permissions" className="mt-4">
                        {detail.permissions.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-8 text-center">Aucune permission dérivée des rôles actifs.</p>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Permission</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Accordée via</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {detail.permissions.map((p: any) => (
                                <TableRow key={p.code}>
                                  <TableCell className="font-medium">{p.nom}</TableCell>
                                  <TableCell><Badge variant="secondary" className="font-normal">{p.action}</Badge></TableCell>
                                  <TableCell className="text-sm text-muted-foreground">{p.roles.join(', ')}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </FadeIn>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
