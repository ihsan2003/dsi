'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { KeyRound, Search, Ban, PauseCircle, PlayCircle } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn } from '@/components/ui/animate'

const statutBadge: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700 border-green-200',
  SUSPENDUE: 'bg-orange-100 text-orange-700 border-orange-200',
  REVOQUEE: 'bg-red-100 text-red-700 border-red-200',
  EXPIREE: 'bg-gray-100 text-gray-600 border-gray-200',
}
const nivBadge: Record<string, string> = {
  STANDARD: 'bg-blue-100 text-blue-700 border-blue-200',
  SENSIBLE: 'bg-orange-100 text-orange-700 border-orange-200',
  PRIVILEGIE: 'bg-red-100 text-red-700 border-red-200',
}

export function HabilitationsClient({ role }: { role: string }) {
  const [habs, setHabs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const canManage = role === 'ADMIN_SI' || role === 'RSSI'

  const fetchData = () => {
    setLoading(true)
    fetch('/api/habilitations')
      .then((r) => r.json())
      .then((d) => setHabs(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const action = async (id: string, act: string) => {
    let motif: string | undefined
    if (act === 'REVOQUER') {
      motif = window.prompt('Motif de la révocation ?') || undefined
      if (motif === undefined) return
    }
    try {
      const res = await fetch(`/api/habilitations/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: act, motif }) })
      if (res.ok) { toast.success('Habilitation mise à jour'); fetchData() }
      else { const d = await res.json(); toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const filtered = habs.filter((h: any) => {
    const s = q.toLowerCase()
    return !s || h?.applicationLibelle?.toLowerCase().includes(s) || h?.beneficiaire?.name?.toLowerCase().includes(s) || h?.profil?.toLowerCase().includes(s)
  })

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <KeyRound className="w-6 h-6 text-primary" />{role === 'DEMANDEUR' ? 'Mes habilitations' : 'Habilitations actives'}
            </h1>
            <p className="text-muted-foreground text-sm">Droits d'accès attribués et leur cycle de vie</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} placeholder="Rechercher..." className="pl-9" />
          </div>
        </div>
      </FadeIn>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <p className="text-muted-foreground p-6">Chargement...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted-foreground p-12 text-center">Aucune habilitation</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {role !== 'DEMANDEUR' && <TableHead>Bénéficiaire</TableHead>}
                    <TableHead>Application</TableHead>
                    <TableHead>Profil</TableHead>
                    <TableHead>Niveau</TableHead>
                    <TableHead>Début</TableHead>
                    <TableHead>Échéance</TableHead>
                    <TableHead>Statut</TableHead>
                    {canManage && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((h: any) => (
                    <TableRow key={h.id}>
                      {role !== 'DEMANDEUR' && <TableCell className="font-medium">{h?.beneficiaire?.name ?? '-'}</TableCell>}
                      <TableCell>{h?.applicationLibelle}</TableCell>
                      <TableCell className="text-muted-foreground">{h?.profil}</TableCell>
                      <TableCell><Badge variant="outline" className={nivBadge[h?.niveauPrivilege] ?? ''}>{h?.niveauPrivilege}</Badge></TableCell>
                      <TableCell className="text-muted-foreground text-sm"><SafeDate date={h?.dateDebut} options={{ dateStyle: 'medium' }} /></TableCell>
                      <TableCell className="text-muted-foreground text-sm">{h?.dateFin ? <SafeDate date={h.dateFin} options={{ dateStyle: 'medium' }} /> : 'Permanente'}</TableCell>
                      <TableCell><Badge variant="outline" className={statutBadge[h?.statut] ?? ''}>{h?.statut}</Badge></TableCell>
                      {canManage && (
                        <TableCell className="text-right whitespace-nowrap">
                          {h?.statut === 'ACTIVE' && (
                            <>
                              <Button size="sm" variant="ghost" onClick={() => action(h.id, 'SUSPENDRE')} title="Suspendre"><PauseCircle className="w-4 h-4" /></Button>
                              <Button size="sm" variant="ghost" onClick={() => action(h.id, 'REVOQUER')} title="Révoquer" className="text-red-600"><Ban className="w-4 h-4" /></Button>
                            </>
                          )}
                          {h?.statut === 'SUSPENDUE' && (
                            <>
                              <Button size="sm" variant="ghost" onClick={() => action(h.id, 'REACTIVER')} title="Réactiver" className="text-green-600"><PlayCircle className="w-4 h-4" /></Button>
                              <Button size="sm" variant="ghost" onClick={() => action(h.id, 'REVOQUER')} title="Révoquer" className="text-red-600"><Ban className="w-4 h-4" /></Button>
                            </>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
