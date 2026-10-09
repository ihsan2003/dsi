'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { ClipboardList, Plus, Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'

export function RevuesClient() {
  const [revues, setRevues] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ titre: '', type: 'TRIMESTRIELLE', observations: '' })

  const fetchRevues = () => {
    fetch('/api/revues')
      .then((r) => r.json())
      .then((d) => setRevues(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchRevues() }, [])

  const handleCreate = async () => {
    if (!form.titre) { toast.error('Titre requis'); return }
    try {
      const res = await fetch('/api/revues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success('Campagne de revue créée')
        setDialogOpen(false)
        setForm({ titre: '', type: 'TRIMESTRIELLE', observations: '' })
        fetchRevues()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-primary" />Revue des droits
            </h1>
            <p className="text-muted-foreground text-sm">Campagnes de revue périodique des habilitations</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />Nouvelle campagne</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Créer une campagne de revue</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Titre *</Label><Input value={form.titre} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, titre: e.target.value })} placeholder="Ex: Revue Q3 2026" /></div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="TRIMESTRIELLE">Trimestrielle</option>
                    <option value="SEMESTRIELLE">Semestrielle</option>
                  </select>
                </div>
                <div className="space-y-2"><Label>Observations</Label><Textarea value={form.observations} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, observations: e.target.value })} rows={3} /></div>
                <Button onClick={handleCreate} className="w-full">Créer</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : revues.length === 0 ? (
        <Card className="shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">Aucune campagne de revue</CardContent></Card>
      ) : (
        <Stagger className="grid grid-cols-1 md:grid-cols-2 gap-4" staggerDelay={0.08}>
          {revues.map((r: any) => (
            <StaggerItem key={r?.id}>
              <Card className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{r?.titre ?? '-'}</CardTitle>
                    <Badge variant={r?.statut === 'TERMINEE' ? 'default' : 'outline'}>
                      {r?.statut === 'TERMINEE' ? 'Terminée' : 'En cours'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <SafeDate date={r?.dateDebut} options={{ dateStyle: 'medium' }} />
                    {r?.dateFin && <> → <SafeDate date={r.dateFin} options={{ dateStyle: 'medium' }} /></>}
                  </div>
                  <Badge variant="outline" className="text-xs">{r?.type ?? '-'}</Badge>
                  {r?.observations && <p className="text-muted-foreground">{r.observations}</p>}
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
