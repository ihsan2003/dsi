'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ShieldAlert, Plus, Ban, CalendarClock } from 'lucide-react'
import { toast } from 'sonner'
import { SafeDate } from '@/components/safe-format'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'

export function ExceptionsClient({ role }: { role: string }) {
  const [exceptions, setExceptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ motif: '', descriptionRisque: '', controlesCompensatoires: '', dateFin: '' })

  const fetchData = () => {
    fetch('/api/exceptions')
      .then((r) => r.json())
      .then((d) => setExceptions(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!form.motif || !form.descriptionRisque || !form.controlesCompensatoires || !form.dateFin) { toast.error('Tous les champs sont requis'); return }
    try {
      const res = await fetch('/api/exceptions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await res.json()
      if (res.ok) {
        toast.success('Exception enregistrée')
        setDialogOpen(false)
        setForm({ motif: '', descriptionRisque: '', controlesCompensatoires: '', dateFin: '' })
        fetchData()
      } else { toast.error(d?.error || 'Erreur') }
    } catch { toast.error('Erreur') }
  }

  const revoquer = async (id: string) => {
    if (!window.confirm('Révoquer cette exception ?')) return
    try {
      const res = await fetch(`/api/exceptions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'REVOQUER' }) })
      if (res.ok) { toast.success('Exception révoquée'); fetchData() }
    } catch { toast.error('Erreur') }
  }

  const statutBadge: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700 border-green-200',
    EXPIREE: 'bg-gray-100 text-gray-600 border-gray-200',
    REVOQUEE: 'bg-red-100 text-red-700 border-red-200',
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-primary" />Exceptions & Dérogations
            </h1>
            <p className="text-muted-foreground text-sm">Accès dérogatoires formalisés avec contrôles compensatoires et échéance</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Nouvelle exception</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Enregistrer une exception</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Motif *</Label><Textarea value={form.motif} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, motif: e.target.value })} rows={2} /></div>
                <div className="space-y-2"><Label>Description du risque *</Label><Textarea value={form.descriptionRisque} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, descriptionRisque: e.target.value })} rows={2} /></div>
                <div className="space-y-2"><Label>Contrôles compensatoires *</Label><Textarea value={form.controlesCompensatoires} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, controlesCompensatoires: e.target.value })} rows={2} /></div>
                <div className="space-y-2"><Label>Date d'échéance *</Label><Input type="date" value={form.dateFin} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, dateFin: e.target.value })} /></div>
                <Button onClick={handleCreate} className="w-full">Enregistrer</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </FadeIn>

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : exceptions.length === 0 ? (
        <Card className="shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">Aucune exception enregistrée</CardContent></Card>
      ) : (
        <Stagger className="grid grid-cols-1 md:grid-cols-2 gap-4" staggerDelay={0.06}>
          {exceptions.map((e: any) => (
            <StaggerItem key={e.id}>
              <Card className="shadow-sm h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base font-mono">{e.numero}</CardTitle>
                    <Badge variant="outline" className={statutBadge[e.statut] ?? ''}>{e.statut}</Badge>
                  </div>
                  {e?.beneficiaire?.name && <p className="text-xs text-muted-foreground">Bénéficiaire : {e.beneficiaire.name}</p>}
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p><span className="font-medium">Motif : </span>{e.motif}</p>
                  <p className="text-muted-foreground"><span className="font-medium text-foreground">Risque : </span>{e.descriptionRisque}</p>
                  <p className="text-muted-foreground"><span className="font-medium text-foreground">Contrôles : </span>{e.controlesCompensatoires}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1"><CalendarClock className="w-3 h-3" />Échéance : <SafeDate date={e.dateFin} options={{ dateStyle: 'medium' }} /></div>
                  {e?.approuveeParNom && <p className="text-xs text-muted-foreground">Approuvée par {e.approuveeParNom}</p>}
                  {e.statut === 'ACTIVE' && (
                    <Button size="sm" variant="outline" className="text-red-600 mt-2" onClick={() => revoquer(e.id)}><Ban className="w-4 h-4 mr-1" />Révoquer</Button>
                  )}
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
