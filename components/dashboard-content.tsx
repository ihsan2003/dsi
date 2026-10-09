'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, CheckCircle, XCircle, Clock, TrendingUp, Shield, AlertTriangle, KeyRound, ShieldAlert, ShieldCheck, ClipboardCheck, UserX, CalendarX, Unlink } from 'lucide-react'
import { DashboardCharts } from '@/components/dashboard-charts'
import { SafeDate } from '@/components/safe-format'
import { FadeIn, SlideIn, Stagger, StaggerItem } from '@/components/ui/animate'

interface DashboardData {
  kpis: { total: number; enCours: number; validesCeMois: number; rejetees: number }
  parNiveau: Array<{ niveau: string; count: number }>
  parMois: Array<{ mois: string; total: number }>
  recentDemandes: Array<any>
  gouvernance?: {
    habilitationsActives: number
    habilitationsPrivilegiees: number
    exceptionsActives: number
    conflitsSoD: number
    habilitationsOrphelines: number
    campagnesEnCours: number
    habsAgentsInactifs: number
    habsExpirees: number
  }
  parCriticite?: Array<{ niveau: string; count: number }>
}

const statutLabels: Record<string, { label: string; color: string }> = {
  EN_ATTENTE_RESPONSABLE: { label: 'En attente RH', color: 'bg-orange-100 text-orange-700' },
  EN_ATTENTE_RSSI: { label: 'En attente RSSI', color: 'bg-yellow-100 text-yellow-700' },
  EN_ATTENTE_ADMIN: { label: 'En attente Admin', color: 'bg-blue-100 text-blue-700' },
  ATTRIBUEE: { label: 'Attribuée', color: 'bg-green-100 text-green-700' },
  REJETEE: { label: 'Rejetée', color: 'bg-red-100 text-red-700' },
}

export function DashboardContent({ role, userName }: { role: string; userName: string }) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const kpis = data?.kpis ?? { total: 0, enCours: 0, validesCeMois: 0, rejetees: 0 }

  const kpiCards = [
    { title: 'Total demandes', value: kpis.total, icon: <FileText className="w-5 h-5" />, color: 'text-primary' },
    { title: 'En cours', value: kpis.enCours, icon: <Clock className="w-5 h-5" />, color: 'text-orange-500' },
    { title: 'Validées ce mois', value: kpis.validesCeMois, icon: <CheckCircle className="w-5 h-5" />, color: 'text-green-500' },
    { title: 'Rejetées', value: kpis.rejetees, icon: <XCircle className="w-5 h-5" />, color: 'text-red-500' },
  ]

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Bonjour, {userName}</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la gestion des habilitations</p>
        </div>
      </FadeIn>

      <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" staggerDelay={0.1}>
        {kpiCards.map((kpi, i) => (
          <StaggerItem key={i}>
            <Card className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{kpi.title}</p>
                    <p className="text-3xl font-bold font-mono mt-1">{loading ? '...' : kpi.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-muted ${kpi.color}`}>{kpi.icon}</div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      {(role === 'ADMIN_SI' || role === 'RSSI') && data?.gouvernance && (
        <FadeIn>
          <div>
            <h2 className="text-lg font-display font-semibold mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Gouvernance des habilitations
            </h2>
            <Stagger className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" staggerDelay={0.06}>
              {[
                { title: 'Habilitations actives', value: data.gouvernance.habilitationsActives, icon: <KeyRound className="w-5 h-5" />, color: 'text-primary', alert: false },
                { title: 'Comptes à privilèges', value: data.gouvernance.habilitationsPrivilegiees, icon: <ShieldCheck className="w-5 h-5" />, color: 'text-indigo-600', alert: false },
                { title: 'Exceptions actives', value: data.gouvernance.exceptionsActives, icon: <ShieldAlert className="w-5 h-5" />, color: 'text-amber-600', alert: false },
                { title: 'Conflits SoD détectés', value: data.gouvernance.conflitsSoD, icon: <AlertTriangle className="w-5 h-5" />, color: 'text-red-600', alert: data.gouvernance.conflitsSoD > 0 },
                { title: 'Campagnes en cours', value: data.gouvernance.campagnesEnCours, icon: <ClipboardCheck className="w-5 h-5" />, color: 'text-green-600', alert: false },
                { title: 'Habilitations orphelines', value: data.gouvernance.habilitationsOrphelines, icon: <Unlink className="w-5 h-5" />, color: 'text-orange-600', alert: data.gouvernance.habilitationsOrphelines > 0 },
                { title: 'Droits d\'agents inactifs', value: data.gouvernance.habsAgentsInactifs, icon: <UserX className="w-5 h-5" />, color: 'text-red-600', alert: data.gouvernance.habsAgentsInactifs > 0 },
                { title: 'Habilitations expirées', value: data.gouvernance.habsExpirees, icon: <CalendarX className="w-5 h-5" />, color: 'text-red-600', alert: data.gouvernance.habsExpirees > 0 },
              ].map((kpi, i) => (
                <StaggerItem key={i}>
                  <Card className={`shadow-sm hover:shadow-md transition-shadow ${kpi.alert ? 'border-red-300 bg-red-50/50' : ''}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground leading-tight">{kpi.title}</p>
                          <p className="text-2xl font-bold font-mono mt-1">{loading ? '...' : kpi.value}</p>
                        </div>
                        <div className={`p-2.5 rounded-xl bg-muted ${kpi.color}`}>{kpi.icon}</div>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </FadeIn>
      )}

      {(role === 'ADMIN_SI' || role === 'RSSI') && (
        <SlideIn from="bottom">
          <DashboardCharts
            parMois={data?.parMois ?? []}
            parNiveau={data?.parNiveau ?? []}
          />
        </SlideIn>
      )}

      <FadeIn>
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Demandes récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground text-sm">Chargement...</p>
            ) : (data?.recentDemandes?.length ?? 0) === 0 ? (
              <p className="text-muted-foreground text-sm">Aucune demande pour le moment</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Demandeur</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Application</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Niveau</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Statut</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentDemandes ?? []).map((d: any) => {
                      const s = statutLabels[d?.statut] ?? { label: d?.statut ?? '-', color: 'bg-gray-100 text-gray-700' }
                      return (
                        <tr key={d?.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="py-2.5 px-3">{d?.demandeur?.name ?? '-'}</td>
                          <td className="py-2.5 px-3 font-medium">{d?.application ?? '-'}</td>
                          <td className="py-2.5 px-3">
                            <Badge variant="outline" className="text-xs">{d?.niveauPrivilege ?? '-'}</Badge>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}>{s.label}</span>
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground">
                            <SafeDate date={d?.createdAt} options={{ dateStyle: 'medium' }} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  )
}
