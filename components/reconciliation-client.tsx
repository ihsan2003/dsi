'use client'

import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import {
  ShieldAlert, Search, AlertTriangle, UserX, KeyRound, MonitorX, RefreshCw, Download,
  CheckCircle2, XCircle, Filter, Clock, UserMinus, Activity, Database, Info,
  ShieldOff, UserCheck, Users, Ban, FileWarning, Ghost, Flame,
  TrendingUp, FileText, Mail, Camera, ChevronDown, ChevronUp,
} from 'lucide-react'
import Link from 'next/link'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RTooltip, CartesianGrid, Legend,
} from 'recharts'

type Criticite = 'CRITIQUE' | 'ELEVE' | 'MOYEN' | 'FAIBLE'

type Ecart = {
  type: 'COMPTE_SANS_HABILITATION' | 'HABILITATION_SANS_COMPTE' | 'ECART_PRIVILEGE' | 'TITULAIRE_INVALIDE'
      | 'HABILITATION_DORMANTE' | 'COMPTE_NON_UTILISE' | 'ACTIVITE_SANS_HABILITATION'
      | 'DROIT_NON_DECLARE' | 'DROIT_FANTOME' | 'PRIVILEGE_NON_DECLARE'
  utilisateur: string | null
  utilisateurNom: string | null
  utilisateurActif: boolean | null
  application: string | null
  applicationCode: string | null
  role: string | null
  roleCode: string | null
  compteId: number | null
  compteIdentifiant: string | null
  habilitationId: number | null
  beneficiaireId?: number | null
  privilege: boolean
  detail: string
  derniereActivite?: string | null
  source?: string | null
  scoreRisque?: number
  criticite?: Criticite
}

type Stats = {
  totalEcarts: number
  compteSansHab: number
  habSansCompte: number
  ecartPrivilege: number
  titulaireInvalide: number
  habilitationDormante: number
  compteNonUtilise: number
  activiteSansHab: number
  droitNonDeclare: number
  droitFantome: number
  privilegeNonDeclare: number
  critiques: number
  eleves: number
  moyens: number
  faibles: number
  comptesActifs: number
  habilitationsActives: number
  applicationsTotal: number
  usageDisponible: boolean
  nbActivites: number
  attributionsDisponibles: boolean
  nbAttributions: number
  seuilJours: number
}

const TYPE_LABELS: Record<string, string> = {
  COMPTE_SANS_HABILITATION: 'Compte sans habilitation',
  HABILITATION_SANS_COMPTE: 'Habilitation sans compte',
  ECART_PRIVILEGE: 'Écart de privilège',
  TITULAIRE_INVALIDE: 'Titulaire invalide',
  HABILITATION_DORMANTE: 'Habilitation dormante',
  COMPTE_NON_UTILISE: 'Compte non utilisé',
  ACTIVITE_SANS_HABILITATION: 'Activité sans habilitation',
  DROIT_NON_DECLARE: 'Droit non déclaré',
  DROIT_FANTOME: 'Droit fantôme',
  PRIVILEGE_NON_DECLARE: 'Privilège non déclaré',
}

const TYPE_COLORS: Record<string, string> = {
  COMPTE_SANS_HABILITATION: 'bg-orange-100 text-orange-700',
  HABILITATION_SANS_COMPTE: 'bg-blue-100 text-blue-700',
  ECART_PRIVILEGE: 'bg-red-100 text-red-700',
  TITULAIRE_INVALIDE: 'bg-rose-100 text-rose-700',
  HABILITATION_DORMANTE: 'bg-amber-100 text-amber-700',
  COMPTE_NON_UTILISE: 'bg-yellow-100 text-yellow-700',
  ACTIVITE_SANS_HABILITATION: 'bg-purple-100 text-purple-700',
  DROIT_NON_DECLARE: 'bg-orange-100 text-orange-800',
  DROIT_FANTOME: 'bg-slate-200 text-slate-700',
  PRIVILEGE_NON_DECLARE: 'bg-red-200 text-red-800',
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  COMPTE_SANS_HABILITATION: <MonitorX className="w-4 h-4" />,
  HABILITATION_SANS_COMPTE: <KeyRound className="w-4 h-4" />,
  ECART_PRIVILEGE: <ShieldAlert className="w-4 h-4" />,
  TITULAIRE_INVALIDE: <UserX className="w-4 h-4" />,
  HABILITATION_DORMANTE: <Clock className="w-4 h-4" />,
  COMPTE_NON_UTILISE: <UserMinus className="w-4 h-4" />,
  ACTIVITE_SANS_HABILITATION: <Activity className="w-4 h-4" />,
  DROIT_NON_DECLARE: <FileWarning className="w-4 h-4" />,
  DROIT_FANTOME: <Ghost className="w-4 h-4" />,
  PRIVILEGE_NON_DECLARE: <Flame className="w-4 h-4" />,
}

const CRIT_COLORS: Record<Criticite, string> = {
  CRITIQUE: 'bg-red-600 text-white',
  ELEVE: 'bg-orange-500 text-white',
  MOYEN: 'bg-amber-400 text-amber-950',
  FAIBLE: 'bg-slate-200 text-slate-600',
}
const CRIT_LABELS: Record<Criticite, string> = {
  CRITIQUE: 'Critique', ELEVE: 'Élevé', MOYEN: 'Moyen', FAIBLE: 'Faible',
}

function Kpi({ icon: Icon, label, value, color }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; color: string }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ReconciliationClient({ role }: { role?: string }) {
  const [data, setData] = useState<{ ecarts: Ecart[]; stats: Stats } | null>(null)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('TOUS')
  const [privFilter, setPrivFilter] = useState<string>('TOUS')
  const [critFilter, setCritFilter] = useState<string>('TOUS')
  const [seuilJours, setSeuilJours] = useState<number>(90)

  // Remédiation
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [excOpen, setExcOpen] = useState(false)
  const [excEcart, setExcEcart] = useState<Ecart | null>(null)
  const [excMotif, setExcMotif] = useState('')
  const [excRisque, setExcRisque] = useState('')
  const [excControles, setExcControles] = useState('')
  const [excDateFin, setExcDateFin] = useState('')
  const [excSaving, setExcSaving] = useState(false)

  const canRemediate = role === 'ADMIN_SI' || role === 'RSSI'

  // Point 4 — tendance / Point 5 — rapport PDF & e-mail
  const [snapshots, setSnapshots] = useState<any[]>([])
  const [showTrend, setShowTrend] = useState(false)
  const [snapBusy, setSnapBusy] = useState(false)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [emailBusy, setEmailBusy] = useState(false)

  async function loadSnapshots() {
    try {
      const res = await fetch('/api/reconciliation/snapshot')
      const j = await res.json()
      if (res.ok) setSnapshots(j.snapshots ?? [])
    } catch { /* silencieux */ }
  }

  async function capturer() {
    setSnapBusy(true)
    try {
      const res = await fetch('/api/reconciliation/snapshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seuil: seuilJours }),
      })
      const j = await res.json()
      if (res.ok) { toast.success('État capturé pour le suivi de tendance'); setShowTrend(true); loadSnapshots() }
      else toast.error(j.error || 'Erreur lors de la capture')
    } catch { toast.error('Erreur réseau') } finally { setSnapBusy(false) }
  }

  async function genererPdf() {
    setPdfBusy(true)
    try {
      const res = await fetch('/api/reconciliation/rapport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'PDF', seuil: seuilJours }),
      })
      const j = await res.json()
      if (!res.ok || !j.request_id) { toast.error(j.error || 'Erreur PDF'); return }
      const t0 = Date.now()
      // Interrogation côté client jusqu'à SUCCESS/FAILED (max ~3 min)
      while (Date.now() - t0 < 180000) {
        await new Promise((r) => setTimeout(r, 1800))
        const sr = await fetch('/api/reconciliation/rapport/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ request_id: j.request_id }),
        })
        const sj = await sr.json()
        if (sj.status === 'SUCCESS' && sj.pdf_base64) {
          const blob = new Blob([Uint8Array.from(atob(sj.pdf_base64), (c) => c.charCodeAt(0))], { type: 'application/pdf' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `rapport_reconciliation_${new Date().toISOString().slice(0, 10)}.pdf`
          a.click()
          URL.revokeObjectURL(url)
          toast.success('Rapport PDF généré')
          return
        }
        if (sj.status === 'FAILED') { toast.error(sj.error || 'Échec de génération du PDF'); return }
      }
      toast.error('Délai de génération du PDF dépassé')
    } catch { toast.error('Erreur réseau') } finally { setPdfBusy(false) }
  }

  async function envoyerEmail() {
    if (!confirm('Envoyer la synthèse des écarts par e-mail au(x) RSSI ?')) return
    setEmailBusy(true)
    try {
      const res = await fetch('/api/reconciliation/rapport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'EMAIL', seuil: seuilJours }),
      })
      const j = await res.json()
      if (res.ok) toast.success(`Rapport envoyé (${j.envoyes}/${j.destinataires} destinataire(s))`)
      else toast.error(j.error || "Erreur lors de l'envoi")
    } catch { toast.error('Erreur réseau') } finally { setEmailBusy(false) }
  }

  async function load() {
    setLoading(true)
    try {
      const res = await fetch(`/api/reconciliation?seuil=${seuilJours}`)
      const j = await res.json()
      if (res.ok) setData(j)
      else toast.error(j.error || 'Erreur lors du chargement')
    } catch {
      toast.error('Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [seuilJours])
  useEffect(() => { loadSnapshots() }, [])

  const ecarts = data?.ecarts ?? []
  const stats = data?.stats ?? { totalEcarts: 0, compteSansHab: 0, habSansCompte: 0, ecartPrivilege: 0, titulaireInvalide: 0, habilitationDormante: 0, compteNonUtilise: 0, activiteSansHab: 0, droitNonDeclare: 0, droitFantome: 0, privilegeNonDeclare: 0, critiques: 0, eleves: 0, moyens: 0, faibles: 0, comptesActifs: 0, habilitationsActives: 0, applicationsTotal: 0, usageDisponible: false, nbActivites: 0, attributionsDisponibles: false, nbAttributions: 0, seuilJours: 90 }

  const filtered = useMemo(() => {
    let list = ecarts
    if (typeFilter !== 'TOUS') list = list.filter((e) => e.type === typeFilter)
    if (critFilter !== 'TOUS') list = list.filter((e) => e.criticite === critFilter)
    if (privFilter === 'OUI') list = list.filter((e) => e.privilege)
    if (privFilter === 'NON') list = list.filter((e) => !e.privilege)
    if (q.trim()) {
      const low = q.toLowerCase()
      list = list.filter((e) =>
        (e.utilisateurNom ?? '').toLowerCase().includes(low) ||
        (e.utilisateur ?? '').toLowerCase().includes(low) ||
        (e.application ?? '').toLowerCase().includes(low) ||
        (e.applicationCode ?? '').toLowerCase().includes(low) ||
        (e.compteIdentifiant ?? '').toLowerCase().includes(low) ||
        (e.role ?? '').toLowerCase().includes(low) ||
        (e.detail ?? '').toLowerCase().includes(low)
      )
    }
    return list
  }, [ecarts, typeFilter, critFilter, privFilter, q])

  function exportCsv() {
    if (filtered.length === 0) return
    const headers = ['Criticité', 'Score', 'Type', 'Utilisateur', 'Email', 'Application', 'Code app', 'Rôle', 'Compte', 'Source', 'Privilège', 'Détail']
    const rows = filtered.map((e) => [
      e.criticite ? CRIT_LABELS[e.criticite] : '',
      String(e.scoreRisque ?? ''),
      TYPE_LABELS[e.type] ?? e.type,
      e.utilisateurNom ?? '',
      e.utilisateur ?? '',
      e.application ?? '',
      e.applicationCode ?? '',
      e.role ?? '',
      e.compteIdentifiant ?? '',
      e.source ?? '',
      e.privilege ? 'Oui' : 'Non',
      e.detail,
    ])
    const bom = '\uFEFF'
    const csv = bom + [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reconciliation_acces_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function revoquer(e: Ecart, key: string) {
    if (!e.habilitationId) return
    if (!confirm(`Révoquer l'habilitation « ${e.role ?? ''} » de ${e.utilisateurNom ?? e.utilisateur ?? 'cet utilisateur'} ?\n\nCette action désactive le droit déclaré et l'inscrit au journal.`)) return
    setBusyKey(key)
    try {
      const res = await fetch('/api/reconciliation/remediation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'REVOQUER',
          habilitationId: e.habilitationId,
          motif: `Révocation suite à écart de réconciliation : ${TYPE_LABELS[e.type] ?? e.type}`,
        }),
      })
      const j = await res.json()
      if (res.ok) { toast.success('Habilitation révoquée'); load() }
      else toast.error(j.error || 'Échec de la révocation')
    } catch {
      toast.error('Erreur réseau')
    } finally {
      setBusyKey(null)
    }
  }

  function ouvrirException(e: Ecart) {
    setExcEcart(e)
    setExcMotif('')
    setExcRisque(e.detail || '')
    setExcControles('')
    // Date de fin par défaut : dans 6 mois
    const d = new Date(); d.setMonth(d.getMonth() + 6)
    setExcDateFin(d.toISOString().slice(0, 10))
    setExcOpen(true)
  }

  async function enregistrerException() {
    if (!excEcart) return
    if (!excMotif.trim() || !excRisque.trim() || !excControles.trim() || !excDateFin) {
      toast.error('Tous les champs de l\'exception sont obligatoires')
      return
    }
    setExcSaving(true)
    try {
      const res = await fetch('/api/reconciliation/remediation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'EXCEPTION',
          beneficiaireId: excEcart.beneficiaireId ?? null,
          motif: excMotif,
          descriptionRisque: excRisque,
          controlesCompensatoires: excControles,
          dateFin: excDateFin,
        }),
      })
      const j = await res.json()
      if (res.ok) {
        toast.success(`Exception ${j.exception?.numero ?? ''} enregistrée`)
        setExcOpen(false)
        load()
      } else toast.error(j.error || 'Échec de l\'enregistrement')
    } catch {
      toast.error('Erreur réseau')
    } finally {
      setExcSaving(false)
    }
  }

  const selCls = 'h-10 rounded-md border border-input bg-background px-3 text-sm'

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <FadeIn>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: '#1F3864' }}>
              <ShieldAlert className="w-7 h-7" /> Réconciliation des accès
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Contrôle croisé entre les droits déclarés (système DSI) et les accès réellement attribués dans les référentiels du SI, priorisé par score de risque.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={load} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Relancer le contrôle
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download className="w-4 h-4 mr-1" /> Exporter CSV
            </Button>
            {canRemediate && (
              <>
                <Button variant="outline" size="sm" onClick={capturer} disabled={snapBusy || loading}>
                  <Camera className={`w-4 h-4 mr-1 ${snapBusy ? 'animate-pulse' : ''}`} /> Capturer l'état
                </Button>
                <Button variant="outline" size="sm" onClick={genererPdf} disabled={pdfBusy || loading}>
                  <FileText className={`w-4 h-4 mr-1 ${pdfBusy ? 'animate-pulse' : ''}`} /> {pdfBusy ? 'Génération…' : 'Rapport PDF'}
                </Button>
                <Button variant="outline" size="sm" onClick={envoyerEmail} disabled={emailBusy || loading}>
                  <Mail className={`w-4 h-4 mr-1 ${emailBusy ? 'animate-pulse' : ''}`} /> Envoyer au RSSI
                </Button>
              </>
            )}
          </div>
        </div>
      </FadeIn>

      {/* KPIs criticité */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi icon={Flame} label="Écarts critiques" value={stats.critiques} color="bg-red-50 text-red-600" />
        <Kpi icon={AlertTriangle} label="Écarts élevés" value={stats.eleves} color="bg-orange-50 text-orange-600" />
        <Kpi icon={ShieldAlert} label="Écarts moyens" value={stats.moyens} color="bg-amber-50 text-amber-600" />
        <Kpi icon={Info} label="Écarts faibles" value={stats.faibles} color="bg-slate-100 text-slate-600" />
      </div>

      {/* KPIs déclaré vs réel */}
      {stats.attributionsDisponibles && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Kpi icon={Flame} label="Privilèges non déclarés" value={stats.privilegeNonDeclare} color="bg-red-50 text-red-600" />
          <Kpi icon={FileWarning} label="Droits non déclarés" value={stats.droitNonDeclare} color="bg-orange-50 text-orange-600" />
          <Kpi icon={Ghost} label="Droits fantômes" value={stats.droitFantome} color="bg-slate-100 text-slate-600" />
          <Kpi icon={Users} label="Attributions analysées" value={stats.nbAttributions} color="bg-teal-50 text-teal-600" />
        </div>
      )}

      {/* KPIs référentiel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi icon={AlertTriangle} label="Écarts détectés" value={stats.totalEcarts} color="bg-red-50 text-red-600" />
        <Kpi icon={MonitorX} label="Comptes sans habilitation" value={stats.compteSansHab} color="bg-orange-50 text-orange-600" />
        <Kpi icon={KeyRound} label="Habilitations sans compte" value={stats.habSansCompte} color="bg-blue-50 text-blue-600" />
        <Kpi icon={UserX} label="Titulaires invalides" value={stats.titulaireInvalide} color="bg-rose-50 text-rose-600" />
      </div>

      {/* Bloc analyse par l'usage réel */}
      {stats.usageDisponible && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Kpi icon={Clock} label="Habilitations dormantes" value={stats.habilitationDormante} color="bg-amber-50 text-amber-600" />
          <Kpi icon={UserMinus} label="Comptes non utilisés" value={stats.compteNonUtilise} color="bg-yellow-50 text-yellow-600" />
          <Kpi icon={Activity} label="Activités sans habilitation" value={stats.activiteSansHab} color="bg-purple-50 text-purple-600" />
          <Kpi icon={Database} label="Lignes de journal analysées" value={stats.nbActivites} color="bg-teal-50 text-teal-600" />
        </div>
      )}
      {/* Suivi de tendance (Point 4) */}
      {snapshots.length > 0 && (
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <button
              type="button"
              onClick={() => setShowTrend((v) => !v)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" style={{ color: '#1F3864' }} />
                <span className="font-semibold text-sm" style={{ color: '#1F3864' }}>
                  Suivi de tendance des écarts ({snapshots.length} relevé{snapshots.length > 1 ? 's' : ''})
                </span>
              </div>
              {showTrend ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            {showTrend && (
              <div className="mt-4">
                {snapshots.length < 2 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    Capturez l'état régulièrement (bouton « Capturer l'état ») pour visualiser l'évolution des écarts dans le temps.
                  </p>
                ) : (
                  <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={snapshots.map((s) => ({
                          date: new Date(s.dateSnapshot).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
                          Total: s.totalEcarts,
                          Critiques: s.critiques,
                          'Privilèges non déclarés': s.privilegeNonDeclare,
                        }))}
                        margin={{ top: 8, right: 16, left: -8, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#eef1f6" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <RTooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line type="monotone" dataKey="Total" stroke="#1F3864" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="Critiques" stroke="#dc2626" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="Privilèges non déclarés" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Bandeau import des attributions réelles */}
      {!stats.attributionsDisponibles && (
        <Card className="shadow-sm border-indigo-200 bg-indigo-50/50">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-indigo-900">Comparaison déclaré / réel non disponible</div>
              <p className="text-sm text-indigo-800/80 mt-0.5">
                Importez l'état des attributions réelles (appartenance aux groupes AD, rôles Nutanix/Sophos par compte) pour détecter les droits non déclarés, les droits fantômes et surtout les ajouts non déclarés à des groupes privilégiés (ex. Domain Admins).
              </p>
            </div>
            <Link href="/attributions-reelles">
              <Button size="sm" style={{ backgroundColor: '#1F3864' }} className="text-white shrink-0">
                <Users className="w-4 h-4 mr-1" /> Importer les attributions
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {!stats.usageDisponible && (
        <Card className="shadow-sm border-blue-200 bg-blue-50/50">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0"><Info className="w-5 h-5" /></div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-blue-900">Analyse par l'usage réel non disponible</div>
              <p className="text-sm text-blue-800/80 mt-0.5">
                Importez des journaux d'activité (exports CSV des référentiels) pour détecter les habilitations dormantes, les comptes non utilisés et les activités sans habilitation.
              </p>
            </div>
            <Link href="/journaux-activite">
              <Button size="sm" variant="outline" className="shrink-0">
                <Database className="w-4 h-4 mr-1" /> Importer des journaux
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Filtres */}
      <Card className="shadow-sm">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Rechercher (nom, email, application, compte...)" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <select className={selCls} value={critFilter} onChange={(e) => setCritFilter(e.target.value)}>
            <option value="TOUS">Criticité : toutes</option>
            <option value="CRITIQUE">Critique</option>
            <option value="ELEVE">Élevé</option>
            <option value="MOYEN">Moyen</option>
            <option value="FAIBLE">Faible</option>
          </select>
          <select className={selCls} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="TOUS">Tous les types</option>
            <option value="PRIVILEGE_NON_DECLARE">Privilège non déclaré</option>
            <option value="DROIT_NON_DECLARE">Droit non déclaré</option>
            <option value="DROIT_FANTOME">Droit fantôme</option>
            <option value="COMPTE_SANS_HABILITATION">Compte sans habilitation</option>
            <option value="HABILITATION_SANS_COMPTE">Habilitation sans compte</option>
            <option value="ECART_PRIVILEGE">Écart de privilège</option>
            <option value="TITULAIRE_INVALIDE">Titulaire invalide</option>
            <option value="HABILITATION_DORMANTE">Habilitation dormante</option>
            <option value="COMPTE_NON_UTILISE">Compte non utilisé</option>
            <option value="ACTIVITE_SANS_HABILITATION">Activité sans habilitation</option>
          </select>
          <select className={selCls} value={privFilter} onChange={(e) => setPrivFilter(e.target.value)}>
            <option value="TOUS">Privilège : tous</option>
            <option value="OUI">Privilégié seulement</option>
            <option value="NON">Standard seulement</option>
          </select>
          <div className="flex items-center gap-2" title="Seuil de dormance : une habilitation ou un compte sans activité depuis ce délai est signalé">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <select className={selCls} value={seuilJours} onChange={(e) => setSeuilJours(Number(e.target.value))}>
              <option value={30}>Dormance : 30 jours</option>
              <option value={60}>Dormance : 60 jours</option>
              <option value={90}>Dormance : 90 jours</option>
              <option value={180}>Dormance : 180 jours</option>
              <option value={365}>Dormance : 365 jours</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Résultat */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">Analyse en cours...</div>
      ) : filtered.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <div className="text-lg font-semibold">Aucun écart détecté</div>
            <p className="text-sm text-muted-foreground mt-1">Les droits déclarés et les accès réels sont alignés pour les critères sélectionnés.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[110px]">Criticité</TableHead>
                    <TableHead className="w-[190px]">Type d'écart</TableHead>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Application</TableHead>
                    <TableHead>Rôle / Profil</TableHead>
                    <TableHead>Compte</TableHead>
                    <TableHead className="w-[70px] text-center">Priv.</TableHead>
                    <TableHead>Détail</TableHead>
                    {canRemediate && <TableHead className="w-[150px] text-center">Remédiation</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((e, i) => {
                    const key = `${e.type}-${e.habilitationId ?? ''}-${e.compteId ?? ''}-${i}`
                    return (
                    <TableRow key={key} className="hover:bg-muted/30">
                      <TableCell>
                        {e.criticite && (
                          <div className="flex flex-col gap-1 items-start">
                            <Badge className={CRIT_COLORS[e.criticite]}>{CRIT_LABELS[e.criticite]}</Badge>
                            <span className="text-[10px] text-muted-foreground">Score {e.scoreRisque}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={`gap-1 ${TYPE_COLORS[e.type] ?? ''}`}>
                          {TYPE_ICONS[e.type]} {TYPE_LABELS[e.type] ?? e.type}
                        </Badge>
                        {e.source && <div className="text-[10px] text-muted-foreground mt-1">{e.source}</div>}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{e.utilisateurNom ?? '—'}</div>
                        <div className="text-xs text-muted-foreground">{e.utilisateur ?? ''}</div>
                        {e.utilisateurActif === false && <Badge variant="outline" className="text-[10px] mt-0.5 text-red-600 border-red-300">Inactif</Badge>}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{e.application ?? '—'}</div>
                        {e.applicationCode && <div className="text-xs text-muted-foreground">{e.applicationCode}</div>}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{e.role ?? '—'}</div>
                        {e.roleCode && <div className="text-xs text-muted-foreground">{e.roleCode}</div>}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-mono">{e.compteIdentifiant ?? '—'}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        {e.privilege
                          ? <Badge className="bg-red-100 text-red-700">Oui</Badge>
                          : <span className="text-xs text-muted-foreground">Non</span>}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[240px] truncate" title={e.detail}>{e.detail}</TableCell>
                      {canRemediate && (
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {e.habilitationId && (
                              <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                disabled={busyKey === key}
                                onClick={() => revoquer(e, key)}>
                                <Ban className="w-3 h-3 mr-1" /> Révoquer
                              </Button>
                            )}
                            <Button size="sm" variant="outline" className="h-7 text-xs"
                              onClick={() => ouvrirException(e)}>
                              <ShieldOff className="w-3 h-3 mr-1" /> Exception
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="p-3 text-xs text-muted-foreground border-t">
              {filtered.length} écart{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
              {filtered.length !== ecarts.length && ` sur ${ecarts.length} au total`}
              {' · triés par score de risque décroissant'}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog exception justifiée */}
      <Dialog open={excOpen} onOpenChange={setExcOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldOff className="w-5 h-5" /> Exception justifiée</DialogTitle>
            <DialogDescription>
              Formaliser une dérogation pour cet écart lorsque l'accès est légitime mais non aligné. L'exception est tracée et datée.
            </DialogDescription>
          </DialogHeader>
          {excEcart && (
            <div className="rounded-md bg-muted/50 p-3 text-sm space-y-1">
              <div><span className="text-muted-foreground">Écart :</span> {TYPE_LABELS[excEcart.type] ?? excEcart.type}</div>
              <div><span className="text-muted-foreground">Concerné :</span> {excEcart.utilisateurNom ?? excEcart.utilisateur ?? excEcart.compteIdentifiant ?? '—'}</div>
              {!excEcart.beneficiaireId && (
                <div className="text-amber-700 text-xs flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Bénéficiaire non rattaché : exception enregistrée sans utilisateur cible.</div>
              )}
            </div>
          )}
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Motif de l'exception *</Label>
              <Input value={excMotif} onChange={(e) => setExcMotif(e.target.value)} placeholder="Ex. Accès requis pour l'exploitation temporaire..." />
            </div>
            <div>
              <Label className="text-xs">Description du risque *</Label>
              <Textarea value={excRisque} onChange={(e) => setExcRisque(e.target.value)} rows={2} />
            </div>
            <div>
              <Label className="text-xs">Contrôles compensatoires *</Label>
              <Textarea value={excControles} onChange={(e) => setExcControles(e.target.value)} rows={2} placeholder="Ex. Revue mensuelle, MFA, journalisation renforcée..." />
            </div>
            <div>
              <Label className="text-xs">Date de fin *</Label>
              <Input type="date" value={excDateFin} onChange={(e) => setExcDateFin(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExcOpen(false)} disabled={excSaving}>Annuler</Button>
            <Button style={{ backgroundColor: '#1F3864' }} className="text-white" onClick={enregistrerException} disabled={excSaving}>
              {excSaving ? 'Enregistrement...' : 'Enregistrer l\'exception'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
