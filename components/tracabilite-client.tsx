'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  GitBranch,
  Search,
  CheckCircle2,
  XCircle,
  Ban,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const niveauLabel: Record<string, string> = {
  RESPONSABLE: 'Responsable hiérarchique',
  RSSI: 'RSSI',
  ADMIN_SI: 'Administrateur SI',
}

const decisionStyle: Record<string, { label: string; cls: string }> = {
  APPROUVEE: { label: 'Approuvée', cls: 'bg-green-100 text-green-700' },
  ATTRIBUEE: { label: 'Attribuée', cls: 'bg-emerald-100 text-emerald-700' },
  REJETEE: { label: 'Rejetée', cls: 'bg-red-100 text-red-700' },
}

const typeStyle: Record<string, { label: string; cls: string; icon: any }> = {
  REVOCATION: { label: 'Révocation', cls: 'bg-red-100 text-red-700', icon: Ban },
  SUSPENSION: { label: 'Suspension', cls: 'bg-orange-100 text-orange-700', icon: PauseCircle },
  REACTIVATION: { label: 'Réactivation', cls: 'bg-green-100 text-green-700', icon: RotateCcw },
}

function Kpi({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TracabiliteClient() {
  const [data, setData] = useState<any>({ approbations: [], revocations: [], stats: {} })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/tracabilite')
      .then((r) => r.json())
      .then((d) => setData(d && !d.error ? d : { approbations: [], revocations: [], stats: {} }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const s = search.toLowerCase()
  const approbations = (data.approbations ?? []).filter((a: any) => {
    if (!search) return true
    return (
      a?.demande?.nomComplet?.toLowerCase()?.includes(s) ||
      a?.demande?.application?.toLowerCase()?.includes(s) ||
      a?.approbateurNom?.toLowerCase()?.includes(s) ||
      niveauLabel[a?.niveau]?.toLowerCase()?.includes(s)
    )
  })
  const revocations = (data.revocations ?? []).filter((r: any) => {
    if (!search) return true
    return (
      r?.beneficiaireNom?.toLowerCase()?.includes(s) ||
      r?.applicationLibelle?.toLowerCase()?.includes(s) ||
      r?.effectueeParNom?.toLowerCase()?.includes(s) ||
      r?.motif?.toLowerCase()?.includes(s)
    )
  })

  const st = data.stats ?? {}

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
            <GitBranch className="w-6 h-6 text-primary" />Traçabilité des approbations & révocations
          </h1>
          <p className="text-muted-foreground text-sm">
            Historique structuré du cycle de vie des habilitations : décisions de validation et retraits de droits
          </p>
        </div>
      </FadeIn>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Kpi icon={ShieldCheck} label="Approbations" value={st.approbations ?? 0} color="bg-blue-100 text-blue-700" />
        <Kpi icon={CheckCircle2} label="Approuvées / attribuées" value={st.approuvees ?? 0} color="bg-green-100 text-green-700" />
        <Kpi icon={XCircle} label="Rejetées" value={st.rejetees ?? 0} color="bg-red-100 text-red-700" />
        <Kpi icon={Ban} label="Révocations" value={st.revocations ?? 0} color="bg-red-100 text-red-700" />
        <Kpi icon={PauseCircle} label="Suspensions" value={st.suspensions ?? 0} color="bg-orange-100 text-orange-700" />
        <Kpi icon={RotateCcw} label="Réactivations" value={st.reactivations ?? 0} color="bg-emerald-100 text-emerald-700" />
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher (bénéficiaire, application, acteur...)"
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue="approbations" className="w-full">
        <TabsList>
          <TabsTrigger value="approbations">Approbations ({approbations.length})</TabsTrigger>
          <TabsTrigger value="revocations">Révocations ({revocations.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="approbations" className="mt-4">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Bénéficiaire</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Application</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Niveau</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Décision</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Acteur</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Commentaire</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                    ) : approbations.length === 0 ? (
                      <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">Aucune approbation</td></tr>
                    ) : approbations.map((a: any) => {
                      const d = decisionStyle[a?.decision] ?? { label: a?.decision, cls: 'bg-gray-100 text-gray-700' }
                      return (
                        <tr key={a?.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                            <SafeDate date={a?.createdAt} options={{ dateStyle: 'short', timeStyle: 'short' }} />
                          </td>
                          <td className="py-3 px-4 font-medium">{a?.demande?.nomComplet ?? '-'}</td>
                          <td className="py-3 px-4">{a?.demande?.application ?? '-'}</td>
                          <td className="py-3 px-4">{niveauLabel[a?.niveau] ?? a?.niveau}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${d.cls}`}>{d.label}</span>
                          </td>
                          <td className="py-3 px-4">{a?.approbateurNom ?? '-'}</td>
                          <td className="py-3 px-4 max-w-xs truncate text-muted-foreground">{a?.commentaire ?? '-'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revocations" className="mt-4">
          <Card className="shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Bénéficiaire</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Application</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Acteur</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Motif</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                    ) : revocations.length === 0 ? (
                      <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Aucune révocation</td></tr>
                    ) : revocations.map((r: any) => {
                      const t = typeStyle[r?.type] ?? { label: r?.type, cls: 'bg-gray-100 text-gray-700', icon: Ban }
                      const TIcon = t.icon
                      return (
                        <tr key={r?.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                            <SafeDate date={r?.createdAt} options={{ dateStyle: 'short', timeStyle: 'short' }} />
                          </td>
                          <td className="py-3 px-4 font-medium">{r?.beneficiaireNom ?? '-'}</td>
                          <td className="py-3 px-4">{r?.applicationLibelle ?? '-'}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${t.cls}`}>
                              <TIcon className="w-3 h-3" />{t.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">{r?.effectueeParNom ?? '-'}</td>
                          <td className="py-3 px-4 max-w-xs truncate text-muted-foreground">{r?.motif ?? '-'}</td>
                        </tr>
                      )
                    })}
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
