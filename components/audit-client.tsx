'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollText, Search } from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const actionColors: Record<string, string> = {
  CREATION_DEMANDE: 'bg-blue-100 text-blue-700',
  VALIDATION_RESPONSABLE: 'bg-green-100 text-green-700',
  VALIDATION_RSSI: 'bg-green-100 text-green-700',
  ATTRIBUTION_ADMIN: 'bg-emerald-100 text-emerald-700',
  REJET_DEMANDE: 'bg-red-100 text-red-700',
  CREATION_UTILISATEUR: 'bg-purple-100 text-purple-700',
  DESACTIVATION_COMPTE: 'bg-orange-100 text-orange-700',
  MODIFICATION_UTILISATEUR: 'bg-yellow-100 text-yellow-700',
  CREATION_REVUE: 'bg-cyan-100 text-cyan-700',
}

export function AuditClient() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/audit')
      .then((r) => r.json())
      .then((d) => setLogs(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = (logs ?? []).filter((l: any) => {
    if (!search) return true
    const s = search.toLowerCase()
    return l?.action?.toLowerCase()?.includes(s) || l?.details?.toLowerCase()?.includes(s) || l?.user?.name?.toLowerCase()?.includes(s)
  })

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2" style={{ color: '#1F3864' }}>
            <ScrollText className="w-6 h-6" style={{ color: '#1F3864' }} />Journal d'audit
          </h1>
          <p className="text-sm text-slate-500">Historique complet de toutes les actions avec horodatage</p>
        </div>
      </FadeIn>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Rechercher dans les logs..." value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} className="pl-10" />
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Utilisateur</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Action</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Détails</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">Chargement...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">Aucun log</td></tr>
                ) : filtered.map((l: any) => (
                  <tr key={l?.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                      <SafeDate date={l?.createdAt} options={{ dateStyle: 'short', timeStyle: 'short' }} />
                    </td>
                    <td className="py-3 px-4 font-medium">{l?.user?.name ?? '-'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${actionColors[l?.action] ?? 'bg-gray-100 text-gray-700'}`}>
                        {l?.action ?? '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-md truncate">{l?.details ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
