'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ShieldCheck, Plus, KeyRound, GitCompareArrows, AlertTriangle, ListChecks } from 'lucide-react'
import { toast } from 'sonner'
import { FadeIn } from '@/components/ui/animate'

const NIVEAU_STYLE: Record<string, { label: string; className: string }> = {
  NORMAL: { label: 'Normal', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  ELEVE: { label: 'Élevé', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  TRES_ELEVE: { label: 'Très élevé', className: 'bg-orange-100 text-orange-700 border-orange-200' },
  CRITIQUE: { label: 'Critique', className: 'bg-red-100 text-red-700 border-red-200' },
}

const CATEGORIE_LABEL: Record<string, string> = {
  TICKET: 'Tickets',
  SUIVI_TACHE_SOLUTION: 'Suivis, tâches & solutions',
  PARC: 'Parc informatique',
  INVENTAIRE: 'Inventaire automatique',
  UTILISATEUR: 'Utilisateurs & comptes',
  ENTITE: 'Entités',
  ADMINISTRATION: 'Administration',
  ACHATS: 'Fournisseurs, contrats & achats',
  REPORTING: 'Statistiques & reporting',
  AUDIT: 'Audit & traçabilité',
  AD_USER: 'AD — Utilisateurs',
  AD_GROUP: 'AD — Groupes',
  AD_COMPUTER: 'AD — Ordinateurs',
  AD_OU: 'AD — Unités organisationnelles',
  NUTANIX_PRISM: 'Nutanix — Prism / Administration',
  NUTANIX_CLUSTER: 'Nutanix — Clusters',
  NUTANIX_VM: 'Nutanix — Machines virtuelles',
  NUTANIX_HOST: 'Nutanix — Hôtes / Nodes',
  NUTANIX_STORAGE: 'Nutanix — Stockage',
  NUTANIX_NETWORK: 'Nutanix — Réseau',
  NUTANIX_IMAGE: 'Nutanix — Images',
  NUTANIX_SNAPSHOT: 'Nutanix — Snapshots',
  NUTANIX_PROTECTION: 'Nutanix — Protection des données',
  NUTANIX_DR: 'Nutanix — Disaster Recovery',
  NUTANIX_PROJECT: 'Nutanix — Projets / Self-Service',
  NUTANIX_CATEGORY: 'Nutanix — Catégories / Tags',
  NUTANIX_IAM: 'Nutanix — IAM / Sécurité / Audit',
  NUTANIX_FLOW: 'Nutanix — Flow / Microsegmentation',
  SOPHOS_ADMINISTRATION: 'Sophos — Administration',
  SOPHOS_INTERFACES: 'Sophos — Interfaces',
  SOPHOS_NETWORK: 'Sophos — Réseau (zones, VLAN)',
  SOPHOS_ROUTING: 'Sophos — Routage',
  SOPHOS_FIREWALL_RULES: 'Sophos — Règles firewall',
  SOPHOS_NAT: 'Sophos — NAT',
  SOPHOS_WEB_PROTECTION: 'Sophos — Web Protection',
  SOPHOS_APP_CONTROL: 'Sophos — Application Control',
  SOPHOS_IPS: 'Sophos — IPS',
  SOPHOS_WEB_FILTERING: 'Sophos — Web Filtering',
  SOPHOS_SSL_TLS: 'Sophos — SSL/TLS',
  SOPHOS_ANTIVIRUS: 'Sophos — Antivirus',
  SOPHOS_EMAIL_PROTECTION: 'Sophos — Email Protection',
  SOPHOS_VPN: 'Sophos — VPN',
  SOPHOS_REMOTE_ACCESS: 'Sophos — Remote Access',
  SOPHOS_SDWAN: 'Sophos — SD-WAN',
  SOPHOS_DHCP: 'Sophos — DHCP',
  SOPHOS_DNS: 'Sophos — DNS',
  SOPHOS_HA: 'Sophos — Haute Disponibilité',
  SOPHOS_WIRELESS: 'Sophos — Wireless',
  SOPHOS_AUTHENTICATION: 'Sophos — Authentification',
  SOPHOS_CERTIFICATES: 'Sophos — Certificats',
  SOPHOS_USERS: 'Sophos — Utilisateurs',
  SOPHOS_GROUPS: 'Sophos — Groupes',
  SOPHOS_ADMINISTRATORS: 'Sophos — Administrateurs',
  SOPHOS_DEVICE_ACCESS: 'Sophos — Device Access',
  SOPHOS_LOGS: 'Sophos — Logs',
  SOPHOS_REPORTS: 'Sophos — Rapports',
  SOPHOS_MONITORING: 'Sophos — Monitoring',
  SOPHOS_DIAGNOSTICS: 'Sophos — Diagnostics',
  SOPHOS_BACKUP: 'Sophos — Sauvegarde',
  SOPHOS_FIRMWARE: 'Sophos — Firmware',
  SOPHOS_LICENSE: 'Sophos — Licences',
  SOPHOS_CONFIGURATION: 'Sophos — Configuration',
  SOPHOS_API: 'Sophos — API',
  SOPHOS_CENTRAL: 'Sophos — Sophos Central',
  SOPHOS_AUDIT: 'Sophos — Audit',
  // Sophos Connect (client VPN IPsec + SSL VPN)
  SOPHOS_CONNECT_CLIENT: 'Sophos Connect — Client',
  SOPHOS_CONNECT_PROFILE: 'Sophos Connect — Profils de connexion',
  SOPHOS_CONNECT_IPSEC: 'Sophos Connect — IPsec VPN',
  SOPHOS_CONNECT_SSLVPN: 'Sophos Connect — SSL VPN',
  SOPHOS_CONNECT_USER: 'Sophos Connect — Utilisateurs VPN',
  SOPHOS_CONNECT_GROUP: 'Sophos Connect — Groupes VPN',
  SOPHOS_CONNECT_AUTH: 'Sophos Connect — Authentification',
  SOPHOS_CONNECT_CERT: 'Sophos Connect — Certificats',
  SOPHOS_CONNECT_NETWORK: 'Sophos Connect — Réseaux autorisés',
  SOPHOS_CONNECT_IP: 'Sophos Connect — Adresses IP',
  SOPHOS_CONNECT_DNS: 'Sophos Connect — DNS',
  SOPHOS_CONNECT_SETTINGS: 'Sophos Connect — Paramètres de connexion',
  SOPHOS_CONNECT_PROVISIONING: 'Sophos Connect — Provisioning',
  SOPHOS_CONNECT_PORTAL: 'Sophos Connect — Portail VPN',
  SOPHOS_CONNECT_MONITORING: 'Sophos Connect — Monitoring',
  SOPHOS_CONNECT_LOGS: 'Sophos Connect — Logs',
  SOPHOS_CONNECT_AUDIT: 'Sophos Connect — Audit',
  SOPHOS_CONNECT_REPORTING: 'Sophos Connect — Reporting',
  SOPHOS_CONNECT_ADMINISTRATION: 'Sophos Connect — Administration',
}

const niveauBadge = (niveau?: string) => NIVEAU_STYLE[niveau ?? 'NORMAL'] ?? NIVEAU_STYLE.NORMAL

export function RolesClient({ role }: { role: string }) {
  const [data, setData] = useState<{ roles: any[]; permissions: any[]; reglesSoD: any[] }>({ roles: [], permissions: [], reglesSoD: [] })
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<{ code: string; nom: string; description: string; privilegie: boolean; permissionIds: string[] }>({ code: '', nom: '', description: '', privilegie: false, permissionIds: [] })
  const isAdmin = role === 'ADMIN_SI'

  const fetchData = () => {
    fetch('/api/roles')
      .then((r) => r.json())
      .then((d) => setData({ roles: d?.roles ?? [], permissions: d?.permissions ?? [], reglesSoD: d?.reglesSoD ?? [] }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const togglePerm = (id: string) => {
    setForm((f) => ({ ...f, permissionIds: f.permissionIds.includes(id) ? f.permissionIds.filter((p) => p !== id) : [...f.permissionIds, id] }))
  }

  const handleCreate = async () => {
    if (!form.code || !form.nom) { toast.error('Code et nom requis'); return }
    try {
      const res = await fetch('/api/roles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await res.json()
      if (res.ok) {
        toast.success('Rôle créé')
        setDialogOpen(false)
        setForm({ code: '', nom: '', description: '', privilegie: false, permissionIds: [] })
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary" />Rôles & Permissions
            </h1>
            <p className="text-muted-foreground text-sm">Modèle RBAC : rôles métier, permissions et règles de séparation des tâches</p>
          </div>
          {isAdmin && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Nouveau rôle</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Créer un rôle</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Code *</Label><Input value={form.code} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Ex: GEST-PAIE" /></div>
                  <div className="space-y-2"><Label>Nom *</Label><Input value={form.nom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, nom: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.privilegie} onChange={(e) => setForm({ ...form, privilegie: e.target.checked })} />Rôle privilégié</label>
                  <div className="space-y-2">
                    <Label>Permissions</Label>
                    <div className="flex flex-wrap gap-2 max-h-72 overflow-y-auto p-1">
                      {data.permissions.map((p: any) => (
                        <button key={p.id} type="button" onClick={() => togglePerm(p.id)} className={`px-2 py-1 rounded border text-xs flex items-center gap-1 ${form.permissionIds.includes(p.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-input'}`}>{p.nom}<span className={`inline-block w-2 h-2 rounded-full ${niveauBadge(p.niveau).className.split(' ')[0]}`} /></button>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleCreate} className="w-full">Créer</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : (
        <Tabs defaultValue="roles">
          <TabsList>
            <TabsTrigger value="roles">Rôles ({data.roles.length})</TabsTrigger>
            <TabsTrigger value="permissions">Permissions ({data.permissions.length})</TabsTrigger>
            <TabsTrigger value="sod">Règles SoD ({data.reglesSoD.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="roles" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.roles.map((r: any) => (
                <div key={r.id}>
                  <Card className="shadow-sm h-full">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0"><KeyRound className="w-4 h-4 text-primary flex-shrink-0" /><CardTitle className="text-base truncate">{r.nom}</CardTitle></div>
                        {r.privilegie && <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">Privilégié</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">{r.code}</p>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {r.description && <p className="text-muted-foreground">{r.description}</p>}
                      <div className="flex flex-wrap gap-1">
                        {(r.permissions ?? []).map((rp: any) => (
                          <Badge key={rp.permissionId} variant="outline" className={`text-xs font-normal ${niveauBadge(rp.permission?.niveau).className}`}>{rp.permission?.nom}</Badge>
                        ))}
                        {(r.permissions ?? []).length === 0 && <span className="text-xs text-muted-foreground">Aucune permission associée</span>}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="permissions" className="mt-4">
            <div className="flex flex-wrap items-center gap-2 mb-4 text-xs text-muted-foreground">
              <span>Niveau de privilège :</span>
              {Object.entries(NIVEAU_STYLE).map(([k, v]) => (
                <Badge key={k} variant="outline" className={v.className}>{v.label}</Badge>
              ))}
            </div>
            <div className="space-y-4">
              {Object.entries(
                data.permissions.reduce((acc: Record<string, any[]>, p: any) => {
                  const cat = p.action || 'AUTRE'
                  ;(acc[cat] = acc[cat] || []).push(p)
                  return acc
                }, {} as Record<string, any[]>)
              ).map(([cat, perms]: [string, any[]]) => (
                <Card key={cat} className="shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-primary" />{CATEGORIE_LABEL[cat] || cat}
                      <Badge variant="secondary" className="text-xs font-normal">{perms.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1.5">
                      {perms.map((p: any) => (
                        <div key={p.id} className="flex items-center justify-between gap-3 py-1 border-b border-border/40 last:border-0">
                          <div className="min-w-0">
                            <p className="text-sm truncate">{p.nom}</p>
                            <p className="text-xs text-muted-foreground font-mono truncate">{p.code}</p>
                          </div>
                          <Badge variant="outline" className={`flex-shrink-0 ${niveauBadge(p.niveau).className}`}>{niveauBadge(p.niveau).label}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="sod" className="mt-4">
            <div className="space-y-3">
              {data.reglesSoD.map((s: any) => (
                <div key={s.id}>
                  <Card className="shadow-sm">
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="flex items-start gap-2 min-w-0">
                          <GitCompareArrows className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium text-sm">{s.libelle}</p>
                            <p className="text-xs text-muted-foreground font-mono">{s.code} — {s.roleA} ⇄ {s.roleB}</p>
                            {s.description && <p className="text-xs text-muted-foreground mt-1">{s.description}</p>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline" className={s.niveauRisque === 'ELEVE' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-orange-100 text-orange-700 border-orange-200'}>{s.niveauRisque}</Badge>
                          <Badge variant={s.traitement === 'BLOCAGE' ? 'destructive' : 'outline'} className="flex items-center gap-1">{s.traitement === 'BLOCAGE' && <AlertTriangle className="w-3 h-3" />}{s.traitement}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
