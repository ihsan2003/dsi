'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FileText, Search, Eye, Filter, FilePlus } from 'lucide-react'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const statutConfig: Record<string, { label: string; color: string }> = {
  EN_ATTENTE_RESPONSABLE: { label: 'En attente RH', color: 'bg-orange-100 text-orange-700' },
  EN_ATTENTE_RSSI: { label: 'En attente RSSI', color: 'bg-yellow-100 text-yellow-700' },
  EN_ATTENTE_ADMIN: { label: 'En attente Admin', color: 'bg-blue-100 text-blue-700' },
  ATTRIBUEE: { label: 'Attribuée', color: 'bg-green-100 text-green-700' },
  REJETEE: { label: 'Rejetée', color: 'bg-red-100 text-red-700' },
}

export function DemandesListClient({ role }: { role: string }) {
  const [demandes, setDemandes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (filterStatut) params.set('statut', filterStatut)
    fetch(`/api/demandes?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setDemandes(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [filterStatut])

  const filtered = (demandes ?? []).filter((d: any) => {
    if (!search) return true
    const s = search.toLowerCase()
    return (
      d?.nomComplet?.toLowerCase()?.includes(s) ||
      d?.application?.toLowerCase()?.includes(s) ||
      d?.demandeur?.name?.toLowerCase()?.includes(s)
    )
  })

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <FileText className="w-6 h-6 text-primary" />
              {role === 'DEMANDEUR' ? 'Mes demandes' : 'Demandes d\'habilitation'}
            </h1>
            <p className="text-muted-foreground text-sm">Consultez et suivez les demandes d'habilitation</p>
          </div>
          {role === 'DEMANDEUR' && (
            <Link href="/demandes/nouvelle">
              <Button><FilePlus className="w-4 h-4 mr-2" />Nouvelle demande</Button>
            </Link>
          )}
        </div>
      </FadeIn>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <select
          className="px-3 py-2 border border-input rounded-md text-sm bg-background"
          value={filterStatut}
          onChange={(e) => setFilterStatut(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="EN_ATTENTE_RESPONSABLE">En attente RH</option>
          <option value="EN_ATTENTE_RSSI">En attente RSSI</option>
          <option value="EN_ATTENTE_ADMIN">En attente Admin</option>
          <option value="ATTRIBUEE">Attribuée</option>
          <option value="REJETEE">Rejetée</option>
        </select>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-muted-foreground text-sm">Chargement...</p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Aucune demande trouvée</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Demandeur</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Application</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Profil</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Niveau</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d: any) => {
                    const s = statutConfig[d?.statut] ?? { label: d?.statut ?? '-', color: 'bg-gray-100 text-gray-700' }
                    return (
                      <tr key={d?.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4">{d?.demandeur?.name ?? d?.nomComplet ?? '-'}</td>
                        <td className="py-3 px-4 font-medium">{d?.application ?? '-'}</td>
                        <td className="py-3 px-4">{d?.profilDemande ?? '-'}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="text-xs">{d?.niveauPrivilege ?? '-'}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.color}`}>{s.label}</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          <SafeDate date={d?.createdAt} options={{ dateStyle: 'short' }} />
                        </td>
                        <td className="py-3 px-4">
                          <Link href={`/demandes/${d?.id}`}>
                            <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                          </Link>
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
    </div>
  )
}
